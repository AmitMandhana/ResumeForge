import { FileSearch, Cpu, Target, BarChart3, FileCode, ArrowUpRight } from 'lucide-react';
import Card from '../ui/Card.jsx';

const features = [
  {
    icon: <FileSearch className="w-6 h-6 text-primary-400" />,
    title: 'Smart Resume Parsing',
    desc: 'Upload PDF or DOCX. We extract every piece of information automatically — no manual input required.',
  },
  {
    icon: <Cpu className="w-6 h-6 text-blue-400" />,
    title: 'AI Content Rewriting',
    desc: 'Gemini 2.5 Pro rewrites your bullets with strong action verbs and ATS-optimized language. Zero fabrication.',
  },
  {
    icon: <Target className="w-6 h-6 text-green-400" />,
    title: 'Master Template Cloning',
    desc: 'Your transformed resume inherits the EXACT layout, spacing, typography, and style of the master template.',
  },
  {
    icon: <BarChart3 className="w-6 h-6 text-yellow-400" />,
    title: 'ATS Score Analysis',
    desc: 'Get a detailed breakdown — keyword coverage, technical depth, recruiter readability, experience quality.',
  },
  {
    icon: <FileCode className="w-6 h-6 text-purple-400" />,
    title: 'Professional LaTeX Output',
    desc: 'Download the generated .tex file and compile it into a pixel-perfect PDF on Overleaf for free.',
  },
  {
    icon: <ArrowUpRight className="w-6 h-6 text-red-400" />,
    title: 'Before vs After',
    desc: 'See exactly what changed — every improved bullet shown side by side with the original weak phrasing.',
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="section-title">Everything You Need to Land the Job</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            ResumeForge AI is not a resume builder. It is a resume transformation engine.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <Card key={i} hover>
              <div className="mb-4 p-3 bg-gray-800/60 rounded-xl w-fit">{f.icon}</div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
