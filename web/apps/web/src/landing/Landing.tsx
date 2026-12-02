import { Footer } from './Footer';
import { Hero } from './Hero';
import {
  About,
  CaseFile,
  Chapter,
  Faq,
  Features,
  FinalCta,
  Gallery,
  Requirements,
  Steps,
} from './Sections';
import './landing.css';

export function Landing() {
  return (
    <>
      <main className="lp">
        <Hero />
        <About />
        <CaseFile />
        <Chapter />
        <Steps />
        <Features />
        <Gallery />
        <Requirements />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
