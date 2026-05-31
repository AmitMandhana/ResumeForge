import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, FileText, Zap, Shield } from 'lucide-react';
import Button from '../ui/Button.jsx';

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(0,0,139,0.3),transparent)]" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse-slow" />

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto animate-fade-in">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/30 rounded-full px-4 py-1.5 mb-8">
          <Sparkles className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-primary-300 font-medium">AI-Powered Resume Transformation</span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight">
          <span className="gradient-text">ResumeForge AI</span>
        </h1>
        <p className="text-2xl md:text-3xl font-semibold text-gray-200 mb-4">
          Transform Any Resume Into A
        </p>
        <p className="text-2xl md:text-3xl font-bold text-white mb-8">
          Recruiter-Approved, ATS-Optimized Resume
        </p>
        <p className="text-lg text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          Upload any resume and receive a completely transformed version that matches your master template's
          exact format, structure, style, and writing philosophy — powered by Gemini AI.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Button
            size="xl"
            onClick={() => navigate('/upload')}
            icon={<Zap className="w-5 h-5" />}
          >
            Generate My Resume
          </Button>
          <Button
            size="xl"
            variant="secondary"
            onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
            icon={<ArrowRight className="w-5 h-5" />}
          >
            See How It Works
          </Button>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-8 text-gray-500 text-sm">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-green-500" />
            <span>Your API key, your cost</span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-400" />
            <span>PDF + LaTeX output</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-400" />
            <span>90+ ATS score</span>
          </div>
        </div>
      </div>
    </section>
  );
}
