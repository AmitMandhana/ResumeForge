import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Key, Eye, EyeOff, Sparkles, Info, ChevronDown, ExternalLink, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import DropZone from '../components/upload/DropZone.jsx';
import Input, { Textarea } from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import { setAppState } from '../lib/store.js';

// ── Provider configs ─────────────────────────────────────────────
const PROVIDERS = [
  { value: 'groq',   label: '⚡ Groq — Free, global, no rate limit issues (Recommended)' },
  { value: 'gemini', label: '   Gemini — Google AI Studio (may have regional quota limits)' },
];

const GROQ_MODELS = [
  { value: 'llama-3.3-70b-versatile', label: '⭐ llama-3.3-70b-versatile (Best quality, free)' },
  { value: 'llama-3.1-8b-instant',    label: 'llama-3.1-8b-instant (Fastest, highest quota)' },
  { value: 'mixtral-8x7b-32768',      label: 'mixtral-8x7b-32768 (Good quality, large context)' },
  { value: 'gemma2-9b-it',            label: 'gemma2-9b-it (Google model via Groq)' },
];

const GEMINI_MODELS = [
  { value: 'gemini-1.5-flash-8b', label: 'gemini-1.5-flash-8b (highest free quota)' },
  { value: 'gemini-1.5-flash',    label: 'gemini-1.5-flash' },
  { value: 'gemini-2.0-flash',    label: 'gemini-2.0-flash' },
  { value: 'gemini-2.5-flash',    label: 'gemini-2.5-flash' },
  { value: 'gemini-2.5-pro',      label: 'gemini-2.5-pro (needs paid plan)' },
];

const DOMAINS = [
  'Auto-detect from resume', 'Software Engineering (Full Stack)', 'Software Engineering (Backend)',
  'Software Engineering (Frontend)', 'VLSI / Embedded Systems', 'AI / Machine Learning / Data Science',
  'Data Engineering', 'Cybersecurity', 'Cloud / DevOps', 'Hardware / Electronics',
  'Mechanical Engineering', 'Civil Engineering', 'Product Management', 'Business / MBA',
  'Research / Academia', 'Healthcare / Biomedical', 'Other',
];

const EXPERIENCE_LEVELS = [
  { value: 'fresher', label: 'Fresher / No Experience' },
  { value: 'entry',   label: 'Entry Level (0–1 year)' },
  { value: 'junior',  label: 'Junior (1–3 years)' },
  { value: 'mid',     label: 'Mid-Level (3–6 years)' },
  { value: 'senior',  label: 'Senior (6+ years)' },
];

const RESUME_LENGTHS = [
  { value: 'auto', label: 'Auto (AI decides)' },
  { value: '1',    label: '1 Page — compact, ideal for freshers' },
  { value: '2',    label: '2 Pages — detailed, ideal for mid/senior' },
];

const TONES = [
  { value: 'technical',    label: 'Technical & Engineering' },
  { value: 'professional', label: 'Professional & Corporate' },
  { value: 'academic',     label: 'Academic & Research' },
  { value: 'product',      label: 'Product & Business' },
];

function SelectField({ label, value, onChange, options, hint }) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm font-medium text-gray-300">{label}</label>}
      <div className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg bg-gray-800/80 border border-gray-700 px-4 py-2.5 pr-10 text-sm text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500">
          {options.map((o) =>
            typeof o === 'string'
              ? <option key={o} value={o}>{o}</option>
              : <option key={o.value} value={o.value}>{o.label}</option>
          )}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      </div>
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

function KeyInput({ label, required, value, show, onChange, onToggle, placeholder }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-400 mb-1 block">{label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <div className="relative">
        <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg bg-gray-800/80 border border-gray-700 px-4 py-2.5 text-sm text-white pr-10 placeholder-gray-600 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" />
        <button type="button" onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

export default function Upload() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [provider, setProvider] = useState('groq');

  // Groq keys (up to 3 for rotation)
  const [groqKeys, setGroqKeys] = useState(['', '', '']);
  const [showGroq, setShowGroq] = useState([false, false, false]);
  const [groqModel, setGroqModel] = useState('llama-3.3-70b-versatile');

  // Gemini keys (up to 3 for rotation)
  const [gemKeys, setGemKeys] = useState(['', '', '']);
  const [showGem, setShowGem] = useState([false, false, false]);
  const [geminiModel, setGeminiModel] = useState('gemini-1.5-flash-8b');

  // Core options
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [resumeLength, setResumeLength] = useState('auto');
  const [experienceLevel, setExperienceLevel] = useState('entry');
  const [domain, setDomain] = useState('Auto-detect from resume');
  const [tone, setTone] = useState('technical');
  const [targetRoles, setTargetRoles] = useState('');
  const [keywords, setKeywords] = useState('');
  const [sectionsToEmphasize, setSectionsToEmphasize] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  function setGroqKey(i, v) { setGroqKeys((p) => p.map((k, j) => j === i ? v : k)); }
  function setGemKey(i, v)  { setGemKeys((p)  => p.map((k, j) => j === i ? v : k)); }
  function toggleGroq(i) { setShowGroq((p) => p.map((v, j) => j === i ? !v : v)); }
  function toggleGem(i)  { setShowGem((p)  => p.map((v, j) => j === i ? !v : v)); }

  function handleSubmit(e) {
    e.preventDefault();
    if (!file) { setFileError('Please upload your resume (PDF or DOCX)'); return; }

    const groqApiKeys = groqKeys.map((k) => k.trim()).filter(Boolean);
    const geminiApiKeys = gemKeys.map((k) => k.trim()).filter(Boolean);

    if (provider === 'groq' && !groqApiKeys.length) { toast.error('Please enter your Groq API key'); return; }
    if (provider === 'gemini' && !geminiApiKeys.length) { toast.error('Please enter your Gemini API key'); return; }

    setFileError('');
    setAppState({
      file, provider,
      groqApiKeys, groqModel,
      geminiApiKeys, geminiModel,
      targetRole, jobDescription, instructions,
      resumeLength, experienceLevel, domain, tone,
      targetRoles, keywords, sectionsToEmphasize,
    });
    navigate('/processing');
  }

  const isGroq = provider === 'groq';

  return (
    <div className="min-h-screen bg-gray-950 py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>
          <h1 className="text-3xl font-bold text-white mb-2">Transform Your Resume</h1>
          <p className="text-gray-400">All settings below feed directly into the AI for a perfectly tailored output.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* ── Provider selector ── */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-primary-400" />
              <h2 className="text-lg font-semibold text-white">AI Provider</h2>
            </div>
            <SelectField value={provider} onChange={setProvider} options={PROVIDERS} />

            {isGroq ? (
              <div className="mt-4 p-3 rounded-xl bg-green-500/5 border border-green-500/20">
                <p className="text-xs text-green-300 font-semibold mb-1">✓ Groq — Recommended for Indian users</p>
                <p className="text-xs text-gray-400">Free tier: 30 requests/min · 6000 requests/day · works globally with no regional blocks.</p>
                <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-xs text-green-400 hover:text-green-300 font-medium">
                  Get free Groq key at console.groq.com <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ) : (
              <div className="mt-4 p-3 rounded-xl bg-yellow-500/5 border border-yellow-500/20">
                <p className="text-xs text-yellow-300 font-semibold mb-1">⚠ Gemini may have zero quota in India/Asia on the free tier</p>
                <p className="text-xs text-gray-400">If you keep getting rate limit errors, switch to Groq above.</p>
              </div>
            )}
          </Card>

          {/* ── API Keys ── */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Key className="w-5 h-5 text-primary-400" />
              <h2 className="text-lg font-semibold text-white">
                {isGroq ? 'Groq API Keys' : 'Gemini API Keys'} <span className="text-red-400">*</span>
              </h2>
            </div>
            <p className="text-xs text-gray-400 mb-4">
              {isGroq
                ? '1 key is enough. Add up to 3 for extra reliability — key rotates on rate limit.'
                : 'Add up to 3 keys. Each AI call uses a different key to avoid rate limits.'}
            </p>

            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                isGroq ? (
                  <KeyInput key={i}
                    label={`Key ${i + 1}${i === 0 ? '' : ' (optional)'}`}
                    required={i === 0}
                    value={groqKeys[i]} show={showGroq[i]}
                    onChange={(v) => setGroqKey(i, v)}
                    onToggle={() => toggleGroq(i)}
                    placeholder={i === 0 ? 'gsk_... (required)' : 'gsk_... (optional)'}
                  />
                ) : (
                  <KeyInput key={i}
                    label={`Key ${i + 1}${i === 0 ? '' : ' (optional)'}`}
                    required={i === 0}
                    value={gemKeys[i]} show={showGem[i]}
                    onChange={(v) => setGemKey(i, v)}
                    onToggle={() => toggleGem(i)}
                    placeholder={i === 0 ? 'AIza... (required)' : 'AIza... (optional)'}
                  />
                )
              ))}
            </div>

            <div className="mt-4 p-3 bg-blue-500/5 rounded-lg border border-blue-500/20">
              <p className="text-xs text-gray-400 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-400 mt-0.5 shrink-0" />
                Keys are used only in your browser and never stored anywhere.
              </p>
            </div>

            <div className="mt-4">
              <SelectField
                label="Model"
                value={isGroq ? groqModel : geminiModel}
                onChange={isGroq ? setGroqModel : setGeminiModel}
                options={isGroq ? GROQ_MODELS : GEMINI_MODELS}
                hint={isGroq ? 'llama-3.3-70b-versatile gives the best resume quality.' : 'gemini-1.5-flash-8b has the highest free quota.'}
              />
            </div>
          </Card>

          {/* ── File upload ── */}
          <Card>
            <h2 className="text-lg font-semibold text-white mb-4">Upload Resume <span className="text-red-400">*</span></h2>
            <DropZone file={file} onFileChange={setFile} error={fileError} />
          </Card>

          {/* ── Target & optimization ── */}
          <Card>
            <h2 className="text-lg font-semibold text-white mb-4">
              Target & Optimization
              <span className="text-sm font-normal text-gray-500 ml-2">(recommended)</span>
            </h2>
            <div className="space-y-4">
              <SelectField label="Experience Level" value={experienceLevel} onChange={setExperienceLevel} options={EXPERIENCE_LEVELS} hint="Affects bullet depth and content density" />
              <SelectField label="Resume Length"    value={resumeLength}    onChange={setResumeLength}    options={RESUME_LENGTHS} />
              <SelectField label="Domain / Field"   value={domain}          onChange={setDomain}          options={DOMAINS} hint="Override auto-detection for domain-specific keywords" />
              <SelectField label="Writing Tone"     value={tone}            onChange={setTone}            options={TONES} />
              <Input label="Primary Target Role" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g. Software Engineer at Google, VLSI Design Engineer" hint="The single most important role you're applying for" />
              <Textarea label="Job Description" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the full job description here for maximum ATS keyword matching…" rows={5} hint="Highest-impact field — maximizes ATS score for that specific role" />
            </div>
          </Card>

          {/* ── Advanced ── */}
          <Card>
            <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} className="w-full flex items-center justify-between text-left">
              <h2 className="text-lg font-semibold text-white">Advanced Options</h2>
              <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
            </button>
            {showAdvanced && (
              <div className="mt-5 space-y-4 border-t border-gray-800 pt-5">
                <Input label="All Target Roles" value={targetRoles} onChange={(e) => setTargetRoles(e.target.value)} placeholder="Software Engineer, Backend Developer, Full Stack Engineer" hint="Comma-separated — AI optimizes for all of them" />
                <Input label="Keywords to Include" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="React, Node.js, System Design, AWS" hint="Only woven in where authentic to your experience" />
                <Input label="Sections to Emphasize" value={sectionsToEmphasize} onChange={(e) => setSectionsToEmphasize(e.target.value)} placeholder="Projects, Achievements, VLSI skills" />
                <Textarea label="Additional Instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Highlight the WildGuard360 project first, use MERN terminology…" rows={3} />
              </div>
            )}
          </Card>

          <Button type="submit" size="xl" className="w-full" icon={<Sparkles className="w-5 h-5" />}>
            Generate My Transformed Resume
          </Button>
          <p className="text-center text-xs text-gray-600">Everything stays in your browser. Zero data sent to any server.</p>
        </form>
      </div>
    </div>
  );
}
