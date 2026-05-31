import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, AlertCircle, Key } from 'lucide-react';
import ProgressTracker from '../components/processing/ProgressTracker.jsx';
import { getAppState, setAppState } from '../lib/store.js';
import { parsePDF } from '../lib/parsers/pdfParser.js';
import { parseDOCX } from '../lib/parsers/docxParser.js';
import { transformResume } from '../lib/ai/gemini.js';
import { generateLatex } from '../lib/template/engine.js';

// 4 micro AI calls + 3 local steps = 7 total
const STEPS = [
  { label: 'Reading resume file',              detail: 'Extracting text from PDF / DOCX…' },
  { label: 'AI · Extract structure  (Call 1)', detail: '~900 tokens — parsing all sections…' },
  { label: 'AI · Rewrite experience (Call 2)', detail: '~200 tokens — action verbs + ATS…' },
  { label: 'AI · Rewrite projects   (Call 3)', detail: '~200 tokens — impact-focused bullets…' },
  { label: 'AI · ATS analysis       (Call 4)', detail: '~300 tokens — scoring your resume…' },
  { label: 'Generating LaTeX',                 detail: 'Injecting into master template…' },
  { label: 'Complete ✓',                       detail: '' },
];

function pct(idx) { return Math.round((idx / (STEPS.length - 1)) * 100); }

export default function Processing() {
  const navigate = useNavigate();
  const ran = useRef(false);
  const [steps, setSteps] = useState(STEPS.map((s) => ({ ...s, status: 'pending' })));
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [activeModel, setActiveModel] = useState('');
  const [keyMsg, setKeyMsg] = useState('');

  function activate(i) {
    setSteps((p) => p.map((s, j) => ({ ...s, status: j === i ? 'active' : j < i ? 'completed' : 'pending' })));
    setProgress(pct(i));
  }
  function complete(i) {
    setSteps((p) => p.map((s, j) => ({ ...s, status: j <= i ? 'completed' : 'pending' })));
    setProgress(pct(i + 1));
  }

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const state = getAppState();
    if (!state?.file) { navigate('/upload'); return; }
    const keys = state.provider === 'groq'
      ? (state.groqApiKeys || [])
      : (state.geminiApiKeys || []);
    if (!keys.filter(Boolean).length) { navigate('/upload'); return; }
    const mdl = state.provider === 'groq' ? state.groqModel : state.geminiModel;
    setActiveModel(`${state.provider || 'groq'} / ${mdl || 'llama-3.3-70b-versatile'}`);
    run(state);
  }, []);

  async function run(state) {
    const {
      file,
      provider = 'groq',
      groqApiKeys = [], groqModel = 'llama-3.3-70b-versatile',
      geminiApiKeys = [], geminiModel = 'gemini-1.5-flash-8b',
      targetRole = '', jobDescription = '', instructions = '',
      resumeLength = 'auto', experienceLevel = 'entry',
      domain = 'Auto-detect from resume', tone = 'technical',
      targetRoles = '', keywords = '', sectionsToEmphasize = '',
    } = state;

    try {
      // Step 0 — read file
      activate(0);
      const ext = file.name.split('.').pop().toLowerCase();
      let resumeText = '';
      if (ext === 'pdf') resumeText = await parsePDF(file);
      else if (ext === 'docx') resumeText = await parseDOCX(file);
      else throw new Error('Unsupported file. Upload a PDF or DOCX.');
      if (!resumeText?.trim() || resumeText.trim().length < 20)
        throw new Error('No text found in file. If it is a scanned PDF, convert to DOCX first.');
      complete(0);

      // Steps 1-4 — AI micro-calls
      const aiResult = await transformResume({
        resumeText, targetRole, jobDescription, instructions,
        resumeLength, experienceLevel, domain, tone,
        targetRoles, keywords, sectionsToEmphasize,
        provider, groqApiKeys, groqModel, geminiApiKeys, geminiModel,
        onProgress: (event, msg) => {
          if (event === 'extract_start') activate(1);
          if (event === 'extract_done')  complete(1);
          if (event === 'exp_start')     activate(2);
          if (event === 'exp_done')      complete(2);
          if (event === 'proj_start')    activate(3);
          if (event === 'proj_done')     complete(3);
          if (event === 'ats_start')     activate(4);
          if (event === 'ats_done')      complete(4);
          if (event === 'key_switch') {
            setKeyMsg(msg);
            setTimeout(() => setKeyMsg(''), 5000);
          }
        },
      });

      // Step 5 — LaTeX
      activate(5);
      await delay(200);
      const texContent = generateLatex(aiResult);
      complete(5);

      // Step 6 — done
      activate(6);
      setProgress(100);
      await delay(400);

      setAppState({ ...state, aiResult, texContent });
      navigate('/results');
    } catch (err) {
      setSteps((prev) => {
        const idx = prev.findIndex((s) => s.status === 'active');
        return idx < 0 ? prev : prev.map((s, i) => i === idx ? { ...s, status: 'failed' } : s);
      });
      setError(err.message || 'Unexpected error. Please try again.');
    }
  }

  function delay(ms) { return new Promise((r) => setTimeout(r, ms)); }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-500/10 border border-primary-500/30 rounded-2xl mb-5">
            <Sparkles className="w-7 h-7 text-primary-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Transforming Your Resume</h1>
          <p className="text-gray-400 text-sm">4 micro-calls · each under 400 tokens · key rotation active</p>
          {activeModel && (
            <p className="text-xs text-gray-600 mt-1">
              Model: <span className="text-primary-400">{activeModel}</span>
            </p>
          )}
        </div>

        {error ? (
          <div className="p-6 rounded-xl border border-red-500/30 bg-red-500/5 text-center">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <h3 className="text-white font-semibold mb-2">Processing Failed</h3>
            <p className="text-sm text-gray-400 whitespace-pre-line mb-5">{error}</p>
            <div className="flex flex-col gap-2 items-center">
              <button onClick={() => navigate('/upload')} className="px-6 py-2.5 bg-primary-500 hover:bg-primary-600 text-white text-sm rounded-lg transition-colors font-medium">
                Go Back & Try Again
              </button>
              <p className="text-xs text-gray-600">Tip: Add a 2nd or 3rd API key on the upload page.</p>
            </div>
          </div>
        ) : (
          <>
            <ProgressTracker steps={steps} overallProgress={progress} />
            {keyMsg && (
              <div className="mt-3 flex items-center gap-2 p-3 rounded-xl bg-primary-500/10 border border-primary-500/30">
                <Key className="w-4 h-4 text-primary-400 shrink-0" />
                <p className="text-xs text-primary-300">{keyMsg}</p>
              </div>
            )}
            <div className="mt-5 grid grid-cols-4 gap-2 text-center">
              {['Call 1', 'Call 2', 'Call 3', 'Call 4'].map((c, i) => {
                const s = steps[i + 1];
                return (
                  <div key={c} className={`rounded-lg p-2 text-xs border ${s?.status === 'completed' ? 'border-green-500/30 bg-green-500/5 text-green-400' : s?.status === 'active' ? 'border-primary-500/40 bg-primary-500/5 text-primary-400' : 'border-gray-800 text-gray-600'}`}>
                    <div className="font-bold">{c}</div>
                    <div className="opacity-70">{i === 0 ? '~900 tok' : i < 3 ? '~200 tok' : '~300 tok'}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
