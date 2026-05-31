import { useState } from 'react';
import { Code, Eye, Copy, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card.jsx';

export default function ResumePreview({ texContent, resumeData }) {
  const [view, setView] = useState('html');
  const [copied, setCopied] = useState(false);

  async function copyTex() {
    await navigator.clipboard.writeText(texContent);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle>Resume Preview</CardTitle>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('html')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === 'html' ? 'bg-primary-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Visual
            </button>
            <button
              onClick={() => setView('latex')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === 'latex' ? 'bg-primary-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <Code className="w-3.5 h-3.5" /> LaTeX Source
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {view === 'html' ? (
          <HtmlPreview resumeData={resumeData} />
        ) : (
          <div className="relative">
            <button
              onClick={copyTex}
              className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white px-3 py-1.5 rounded-lg text-xs transition-colors"
            >
              {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <pre className="resume-preview bg-gray-950 rounded-xl p-6 overflow-x-auto text-xs leading-relaxed text-green-300 max-h-[600px] overflow-y-auto">
              {texContent}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function HtmlPreview({ resumeData }) {
  if (!resumeData) return <p className="text-gray-400">No preview available.</p>;
  const { personal_info: p, education, experience, projects, skills, achievements, leadership } = resumeData;

  return (
    <div className="bg-white text-gray-900 rounded-xl p-8 font-serif text-[11px] leading-relaxed max-h-[700px] overflow-y-auto shadow-inner">
      {/* Header */}
      <div className="text-center border-b-0 mb-4">
        <h1 className="text-2xl font-black uppercase tracking-widest" style={{ color: '#00008B' }}>
          {p?.name}
        </h1>
        <div className="flex flex-wrap justify-center gap-2 mt-2 text-xs text-gray-600">
          {p?.phone && <span>📞 {p.phone}</span>}
          {p?.email && <span>✉ {p.email}</span>}
          {p?.github_url && <a href={p.github_url} className="text-blue-700 underline" target="_blank" rel="noopener noreferrer">GitHub</a>}
          {p?.linkedin_url && <a href={p.linkedin_url} className="text-blue-700 underline" target="_blank" rel="noopener noreferrer">LinkedIn</a>}
          {p?.leetcode_url && <a href={p.leetcode_url} className="text-blue-700 underline" target="_blank" rel="noopener noreferrer">LeetCode</a>}
          {p?.portfolio_url && <a href={p.portfolio_url} className="text-blue-700 underline" target="_blank" rel="noopener noreferrer">Portfolio</a>}
        </div>
      </div>

      {/* Section helper */}
      {education?.length > 0 && <Section title="Education">
        {education.map((e, i) => (
          <div key={i} className="flex justify-between mb-1">
            <span><strong>{e.institution}</strong> — {e.degree} {e.grade && <em>({e.grade})</em>}</span>
            <span className="italic text-gray-500 shrink-0 ml-2">{e.year}</span>
          </div>
        ))}
      </Section>}

      {experience?.length > 0 && <Section title="Experience">
        {experience.map((exp, i) => (
          <div key={i} className="mb-3">
            <div className="flex justify-between"><strong>{exp.title}, {exp.company}</strong><em className="text-gray-500">{exp.period}</em></div>
            {exp.technologies && <em className="text-gray-500 text-xs">{exp.technologies}</em>}
            <ul className="list-none mt-1 space-y-0.5">
              {exp.bullets?.map((b, j) => <li key={j} className="flex gap-1"><span>○</span>{b}</li>)}
            </ul>
          </div>
        ))}
      </Section>}

      {projects?.length > 0 && <Section title="Projects">
        {projects.map((proj, i) => (
          <div key={i} className="mb-3">
            <div><strong>{proj.name}</strong></div>
            {proj.technologies && <em className="text-gray-500 text-xs">{proj.technologies}</em>}
            <ul className="list-none mt-1 space-y-0.5">
              {proj.bullets?.map((b, j) => <li key={j} className="flex gap-1"><span>○</span>{b}</li>)}
            </ul>
          </div>
        ))}
      </Section>}

      {skills?.length > 0 && <Section title="Skills">
        {skills.map((s, i) => (
          <p key={i}><strong>{s.category}:</strong> {s.items}</p>
        ))}
      </Section>}

      {achievements?.length > 0 && <Section title="Achievements and Certifications">
        {achievements.map((a, i) => <p key={i} className="mb-1">• {a}</p>)}
      </Section>}

      {leadership?.length > 0 && <Section title="Positions of Responsibility">
        {leadership.map((l, i) => (
          <div key={i} className="mb-2">
            <strong>{l.role}, {l.organization}</strong>
            <ul className="list-none mt-0.5 space-y-0.5">
              {l.bullets?.map((b, j) => <li key={j} className="flex gap-1 text-gray-700"><span>○</span>{b}</li>)}
            </ul>
          </div>
        ))}
      </Section>}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-4">
      <h2
        className="text-sm font-black uppercase tracking-wider border-b pb-0.5 mb-2"
        style={{ color: '#00008B', borderColor: '#00008B' }}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}
