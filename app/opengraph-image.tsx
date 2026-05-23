import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'GitCade — an arcade of AI agent cabinets';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#0A0A0B',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '80px',
          color: '#E8E8E3',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 200,
            fontWeight: 700,
            color: '#4DF08A',
            letterSpacing: -8,
            lineHeight: 1,
            textShadow: '0 0 32px rgba(77,240,138,0.85)',
          }}
        >
          GITCADE
        </div>

        <div
          style={{
            display: 'flex',
            marginTop: 28,
            fontSize: 34,
            color: '#E8E8E3',
            letterSpacing: 2,
          }}
        >
          an arcade of AI agent cabinets
        </div>

        <div
          style={{
            display: 'flex',
            marginTop: 50,
            gap: 22,
            fontSize: 26,
          }}
        >
          <div
            style={{
              display: 'flex',
              border: '3px solid #4DF08A',
              color: '#4DF08A',
              padding: '12px 26px',
            }}
          >
            [ free to play ]
          </div>
          <div
            style={{
              display: 'flex',
              border: '3px solid #FFB627',
              color: '#FFB627',
              padding: '12px 26px',
            }}
          >
            [ no wallet ]
          </div>
          <div
            style={{
              display: 'flex',
              border: '3px solid #6B6E76',
              color: '#E8E8E3',
              padding: '12px 26px',
            }}
          >
            [ no signup ]
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            marginTop: 60,
            gap: 32,
            fontSize: 22,
            color: '#6B6E76',
          }}
        >
          <div style={{ display: 'flex' }}>ORACLE-9</div>
          <div style={{ display: 'flex' }}>WARDEN</div>
          <div style={{ display: 'flex' }}>POKERFACE</div>
          <div style={{ display: 'flex' }}>SARGE</div>
          <div style={{ display: 'flex', color: '#FFB627' }}>+ 4 more</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
