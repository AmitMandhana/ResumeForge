import { Upload, Brain, FileText, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button.jsx';

const steps = [
  {
    num: '01',
    icon: <Upload className="w-7 h-7 text-primary-400" />,
    title: 'Upload Your Resume',
    desc: 'Drop in any PDF or DOCX resume. Add your target role and job description for extra optimization.',
  },
  {
    num: '02',
    icon: <Brain className="w-7 h-7 text-blue-400" />,
    title: 'AI Transformation',
    desc: 'Gemini 2.5 Pro reads your content and rewrites every bullet using your master template\'s exact style.',
  },
  {
    num: '03',
    icon: <FileText className="w-7 h-7 text-green-400" />,
    title: 'LaTeX Generation',
    desc: 'Your optimized content is injected into the locked master LaTeX template. Design never changes.',
  },
  {
    num: '04',
    icon: <Download className="w-7 h-7 text-yellow-400" />,
    title: 'Download & Compile',
    desc: 'Download the .tex file. Open Overleaf, upload it, and get your professional PDF in seconds.',
  },
];

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <section className="py-24 px-6 bg-gray-900/40">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="section-title">How It Works</h2>
          <p className="text-gray-400 text-lg">Four steps from any resume to a recruiter-ready masterpiece.</p>
        </div>

        <div className="space-y-8 mb-16">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-6 items-start group">
              <div className="flex-shrink-0 flex flex-col items-center">
                <div className="w-14 h-14 rounded-xl bg-gray-800 border border-gray-700 group-hover:border-primary-500/50 flex items-center justify-center transition-colors">
                  {step.icon}
                </div>
                {i < steps.length - 1 && (
                  <div className="w-0.5 h-8 bg-gray-700 mt-2" />
                )}
              </div>
              <div className="flex-1 pt-1 pb-8">
                <div className="text-xs text-primary-400 font-bold mb-1">{step.num}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-gray-400 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button size="xl" onClick={() => navigate('/upload')}>
            Get Started — It's Free
          </Button>
          <p className="text-gray-500 text-sm mt-4">No account needed. Bring your own Gemini API key.</p>
        </div>
      </div>
    </section>
  );
}
