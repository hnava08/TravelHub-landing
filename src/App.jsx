import ScrollProgress from './components/ScrollProgress';
import SectionDivider from './components/SectionDivider';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import ProblemSolution from './components/ProblemSolution';
import Features from './components/Features';
import Pricing from './components/Pricing';
import SocialProof from './components/SocialProof';
import ContactForm from './components/ContactForm';

function App() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <SectionDivider />
        <ProblemSolution />
        <SectionDivider />
        <Features />
        <SectionDivider />
        <Pricing />
        <SectionDivider />
        <SocialProof />
        <SectionDivider />
        <ContactForm />
      </main>
    </>
  );
}

export default App;
