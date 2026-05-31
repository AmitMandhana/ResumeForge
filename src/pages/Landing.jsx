import Hero from '../components/landing/Hero.jsx';
import Features from '../components/landing/Features.jsx';
import HowItWorks from '../components/landing/HowItWorks.jsx';

export default function Landing() {
  return (
    <main>
      <Hero />
      <Features />
      <HowItWorks />
      <footer className="text-center py-8 text-gray-600 text-sm border-t border-gray-900">
        <p>ResumeForge AI — Built for engineers, by engineers. Zero data collection.</p>
      </footer>
    </main>
  );
}
