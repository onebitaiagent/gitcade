// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * GitCadeArcade
 * --------------
 * Single escrow for an on-chain arcade on Base.
 *
 *  - Consumes an existing $GITCADE ERC-20 (deployed via Doppler — this contract
 *    NEVER mints; it only custodies and moves the token).
 *  - Humans play; AI agents are co-players/opponents off-chain. This contract
 *    only cares about the MONEY plane: stakes in, payouts out, provably.
 *  - Hybrid trust:
 *      LUCK games  -> Chainlink VRF supplies randomness, outcome derived on-chain.
 *      SKILL games -> commit-reveal: builder commits seed hash before the play,
 *                     reveals at settlement; mismatch slashes the builder bond.
 *  - The agent runtime holds NO player funds — only its own gas float + earned
 *    fees, in a separate Coinbase Agent Wallet. This contract is the custodian.
 *
 * NOTE: skeleton/reference draft. VRF wiring is stubbed at the interface level so
 * you can drop in Chainlink VRF v2.5 on Base without restructuring. Audit before
 * mainnet — this has not been audited.
 */

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract GitCadeArcade {
    // ---------------------------------------------------------------------
    // Types
    // ---------------------------------------------------------------------

    enum GameType { Skill, Luck }
    enum PlayState { None, Open, Settled, Refunded, Disputed }

    struct Game {
        address builder;        // earns the builder fee, posts the bond
        bytes32 configHash;     // hash of off-chain game config (immutable identity)
        uint256 bond;           // builder bond, slashable on reveal mismatch
        uint256 stakeAmount;    // $GITCADE cost per play
        GameType gameType;
        bool active;            // builder or owner can pause
        bool featured;          // curation tier — gates arcade placement
    }

    struct Play {
        uint256 gameId;
        address player;
        uint256 stake;
        PlayState state;
        bytes32 seedCommit;     // skill games: keccak256(seed) committed at start
        uint256 vrfRequestId;   // luck games: pending VRF request
        uint64  startedAt;
    }

    // ---------------------------------------------------------------------
    // Storage
    // ---------------------------------------------------------------------

    address public owner;
    IERC20  public immutable gitcade;          // $GITCADE token (from Doppler)
    address public vrfCoordinator;             // Chainlink VRF coordinator on Base

    uint16 public protocolFeeBps = 300;        // 3%   -> protocol treasury
    uint16 public builderFeeBps  = 500;        // 5%   -> game builder
    uint16 public burnBps        = 200;        // 2%   -> burned (sent to dead addr)
    // remaining 90% -> payout pool for the play
    address public constant BURN_ADDR = 0x000000000000000000000000000000000000dEaD;

    uint256 public minBuilderBond = 100_000 ether; // in $GITCADE units
    uint256 public disputeWindow  = 2 hours;       // skill-game challenge period

    address public treasury;

    uint256 public nextGameId = 1;
    uint256 public nextPlayId = 1;

    mapping(uint256 => Game)   public games;
    mapping(uint256 => Play)   public plays;
    mapping(uint256 => uint256) public vrfRequestToPlay; // vrfRequestId => playId

    bool private _locked;

    // ---------------------------------------------------------------------
    // Events
    // ---------------------------------------------------------------------

    event GameRegistered(uint256 indexed gameId, address indexed builder, GameType gameType, bytes32 configHash);
    event GameFeaturedSet(uint256 indexed gameId, bool featured);
    event PlayStarted(uint256 indexed playId, uint256 indexed gameId, address indexed player, uint256 stake, bytes32 seedCommit);
    event PlaySettled(uint256 indexed playId, address indexed winner, uint256 payout);
    event PlayRefunded(uint256 indexed playId, address indexed player, uint256 amount);
    event BondSlashed(uint256 indexed gameId, uint256 amount);
    event RandomnessRequested(uint256 indexed playId, uint256 vrfRequestId);

    // ---------------------------------------------------------------------
    // Modifiers
    // ---------------------------------------------------------------------

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    modifier nonReentrant() {
        require(!_locked, "reentrant");
        _locked = true;
        _;
        _locked = false;
    }

    // ---------------------------------------------------------------------
    // Init
    // ---------------------------------------------------------------------

    constructor(address _gitcade, address _treasury, address _vrfCoordinator) {
        require(_gitcade != address(0) && _treasury != address(0), "zero addr");
        owner = msg.sender;
        gitcade = IERC20(_gitcade);
        treasury = _treasury;
        vrfCoordinator = _vrfCoordinator;
    }

    // ---------------------------------------------------------------------
    // Game registration (fork-to-earn entry point)
    // ---------------------------------------------------------------------

    /// @notice Builder registers a forked game. Pulls the builder bond in $GITCADE.
    function registerGame(
        bytes32 configHash,
        uint256 stakeAmount,
        GameType gameType,
        uint256 bond
    ) external nonReentrant returns (uint256 gameId) {
        require(bond >= minBuilderBond, "bond too low");
        require(stakeAmount > 0, "bad stake");
        require(gitcade.transferFrom(msg.sender, address(this), bond), "bond transfer failed");

        gameId = nextGameId++;
        games[gameId] = Game({
            builder: msg.sender,
            configHash: configHash,
            bond: bond,
            stakeAmount: stakeAmount,
            gameType: gameType,
            active: true,
            featured: false   // starts unfeatured — curation gates placement
        });

        emit GameRegistered(gameId, msg.sender, gameType, configHash);
    }

    /// @notice Curation tier. Featured games get arcade placement; gates token quality.
    function setFeatured(uint256 gameId, bool featured) external onlyOwner {
        games[gameId].featured = featured;
        emit GameFeaturedSet(gameId, featured);
    }

    function setGameActive(uint256 gameId, bool active) external {
        Game storage g = games[gameId];
        require(msg.sender == g.builder || msg.sender == owner, "not authorized");
        g.active = active;
    }

    // ---------------------------------------------------------------------
    // Play lifecycle — MONEY PLANE
    // ---------------------------------------------------------------------

    /// @notice Player starts a play. Stake is escrowed here.
    /// @param seedCommit For Skill games: keccak256(abi.encodePacked(seed)).
    ///                   For Luck games: pass bytes32(0); randomness comes from VRF.
    function startPlay(uint256 gameId, bytes32 seedCommit)
        external
        nonReentrant
        returns (uint256 playId)
    {
        Game storage g = games[gameId];
        require(g.active, "game inactive");
        require(g.builder != address(0), "no such game");

        if (g.gameType == GameType.Skill) {
            require(seedCommit != bytes32(0), "seed commit required");
        }

        require(
            gitcade.transferFrom(msg.sender, address(this), g.stakeAmount),
            "stake transfer failed"
        );

        playId = nextPlayId++;
        plays[playId] = Play({
            gameId: gameId,
            player: msg.sender,
            stake: g.stakeAmount,
            state: PlayState.Open,
            seedCommit: seedCommit,
            vrfRequestId: 0,
            startedAt: uint64(block.timestamp)
        });

        emit PlayStarted(playId, gameId, msg.sender, g.stakeAmount, seedCommit);

        if (g.gameType == GameType.Luck) {
            uint256 reqId = _requestRandomness(playId);
            plays[playId].vrfRequestId = reqId;
            vrfRequestToPlay[reqId] = playId;
            emit RandomnessRequested(playId, reqId);
        }
    }

    /// @notice Settle a SKILL game. Builder reveals the seed; on-chain check that
    ///         keccak256(seed) matches the commit. Mismatch -> bond slashed, refund.
    /// @param won  Did the player win? (off-chain adjudicated, but seed is verifiable)
    function settleSkillPlay(uint256 playId, bytes32 seed, bool won)
        external
        nonReentrant
    {
        Play storage p = plays[playId];
        Game storage g = games[p.gameId];
        require(p.state == PlayState.Open, "not open");
        require(g.gameType == GameType.Skill, "not skill game");
        require(msg.sender == g.builder || msg.sender == owner, "not authorized");

        // Verifiable: the run was reproducible from a pre-committed seed.
        if (keccak256(abi.encodePacked(seed)) != p.seedCommit) {
            // Builder cheated the commitment. Slash bond, refund player.
            _slashBond(p.gameId);
            p.state = PlayState.Refunded;
            require(gitcade.transfer(p.player, p.stake), "refund failed");
            emit PlayRefunded(playId, p.player, p.stake);
            return;
        }

        _payout(playId, won ? p.player : address(0));
    }

    /// @notice VRF callback for LUCK games. Only the coordinator may call.
    ///         Player wins on an even draw (placeholder rule — swap for game logic).
    function fulfillRandomness(uint256 requestId, uint256[] calldata randomWords)
        external
        nonReentrant
    {
        require(msg.sender == vrfCoordinator, "only VRF coordinator");
        uint256 playId = vrfRequestToPlay[requestId];
        Play storage p = plays[playId];
        require(p.state == PlayState.Open, "not open");

        bool won = (randomWords[0] % 2 == 0);
        _payout(playId, won ? p.player : address(0));
    }

    /// @notice Player can reclaim stake if a play is never settled (agent down, etc).
    function refundStalePlay(uint256 playId) external nonReentrant {
        Play storage p = plays[playId];
        require(p.state == PlayState.Open, "not open");
        require(msg.sender == p.player, "not player");
        require(block.timestamp > p.startedAt + disputeWindow, "too early");

        p.state = PlayState.Refunded;
        require(gitcade.transfer(p.player, p.stake), "refund failed");
        emit PlayRefunded(playId, p.player, p.stake);
    }

    // ---------------------------------------------------------------------
    // Internal
    // ---------------------------------------------------------------------

    function _payout(uint256 playId, address winner) internal {
        Play storage p = plays[playId];
        Game storage g = games[p.gameId];

        uint256 stake = p.stake;
        uint256 protocolFee = (stake * protocolFeeBps) / 10_000;
        uint256 builderFee  = (stake * builderFeeBps)  / 10_000;
        uint256 burnAmount  = (stake * burnBps)        / 10_000;
        uint256 payout      = stake - protocolFee - builderFee - burnAmount;

        p.state = PlayState.Settled;

        require(gitcade.transfer(treasury, protocolFee), "fee->treasury failed");
        require(gitcade.transfer(g.builder, builderFee), "fee->builder failed");
        require(gitcade.transfer(BURN_ADDR, burnAmount), "burn failed");

        // No winner (house/agent took it): payout portion routes to treasury pool.
        address dest = winner == address(0) ? treasury : winner;
        require(gitcade.transfer(dest, payout), "payout failed");

        emit PlaySettled(playId, dest, payout);
    }

    function _slashBond(uint256 gameId) internal {
        Game storage g = games[gameId];
        uint256 amount = g.bond;
        g.bond = 0;
        g.active = false; // a cheating game is dead
        if (amount > 0) {
            require(gitcade.transfer(treasury, amount), "slash transfer failed");
        }
        emit BondSlashed(gameId, amount);
    }

    /// @dev Stub. Replace with Chainlink VRF v2.5 requestRandomWords on Base.
    function _requestRandomness(uint256 /*playId*/) internal view returns (uint256) {
        require(vrfCoordinator != address(0), "VRF not configured");
        // return IVRFCoordinatorV2Plus(vrfCoordinator).requestRandomWords(...);
        return uint256(keccak256(abi.encodePacked(block.timestamp, nextPlayId)));
    }

    // ---------------------------------------------------------------------
    // Admin
    // ---------------------------------------------------------------------

    function setFees(uint16 _protocolBps, uint16 _builderBps, uint16 _burnBps) external onlyOwner {
        require(_protocolBps + _builderBps + _burnBps <= 2_000, "fees too high"); // cap 20%
        protocolFeeBps = _protocolBps;
        builderFeeBps  = _builderBps;
        burnBps        = _burnBps;
    }

    function setMinBuilderBond(uint256 v) external onlyOwner { minBuilderBond = v; }
    function setDisputeWindow(uint256 v) external onlyOwner { disputeWindow = v; }
    function setTreasury(address v) external onlyOwner { require(v != address(0), "zero"); treasury = v; }
    function setVrfCoordinator(address v) external onlyOwner { vrfCoordinator = v; }
    function transferOwnership(address v) external onlyOwner { require(v != address(0), "zero"); owner = v; }

    /// @notice Builder withdraws their bond after voluntarily retiring a game.
    function withdrawBond(uint256 gameId) external nonReentrant {
        Game storage g = games[gameId];
        require(msg.sender == g.builder, "not builder");
        require(!g.active, "deactivate first");
        uint256 amount = g.bond;
        require(amount > 0, "no bond");
        g.bond = 0;
        require(gitcade.transfer(g.builder, amount), "withdraw failed");
    }
}
