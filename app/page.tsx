import { Nav, Footer } from '@/components/sections/Chrome';
import {
  Hero,
  HowItWorks,
  FeaturedRail,
  TokenBrief,
  BuilderBand,
} from '@/components/sections/Landing';

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <HowItWorks />
        <FeaturedRail />
        <TokenBrief />
        <BuilderBand />
      </main>
      <Footer />
    </>
  );
}
