import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Home, Star, CheckCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAppState, setAppState } from '../lib/store.js';
import AtsAnalysis from '../components/results/AtsAnalysis.jsx';
import BeforeAfter from '../components/results/BeforeAfter.jsx';
import Downloads from '../components/results/Downloads.jsx';
import ResumePreview from '../components/results/ResumePreview.jsx';
import ReviewEdit from '../components/results/ReviewEdit.jsx';
import Badge from '../components/ui/Badge.jsx';

const TABS = ['ATS Analysis', 'Resume Preview', 'Before & After', 'Download', 'Review & Edit'];

export default function Results() {
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [tab, setTab] = useState(0);
  const [editBanner, setEditBanner] = useState(false);

  useEffect(() => {
    const s = getAppState();
    if (!s?.aiResult || !s?.texContent) {
      navigate('/upload');
      return;
    }
    setState(s);
  }, []);

  function handleResumeUpdated(newTexContent) {
    setState((prev) => {
      const next = { ...prev, texContent: newTexContent };
      setAppState(next);
      return next;
    });
    setTab(3);
    setEditBanner(true);
    toast.success('Resume updated!', { duration: 3000 });
  }

  if (!state) return null;

  const { aiResult, texContent } = state;
  const { ats_analysis, before_after } = aiResult;
  const name = aiResult.personal_info?.name;

  const scoreColor = ats_analysis?.overall_score >= 85
    ? 'success' : ats_analysis?.overall_score >= 70 ? 'warning' : 'danger';

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-gray-950/90 backdrop-blur border-b border-gray-900">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-white">ResumeForge AI</h1>
            {ats_analysis?.overall_score && (
              <Badge variant={scoreColor} className="text-sm px-3 py-1">
                <Star className="w-3.5 h-3.5" />
                ATS Score: {ats_analysis.overall_score}/100
              </Badge>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/upload')}
              className="flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg text-sm transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> New Resume
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg text-sm transition-colors"
            >
              <Home className="w-3.5 h-3.5" /> Home
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Success banner */}
        <div className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-primary-500/10 to-indigo-500/10 border border-primary-500/20 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">
              Resume Transformed Successfully{name ? ` for ${name}` : ''}!
            </h2>
            <p className="text-gray-400 text-sm">
              Your resume has been rewritten in the exact format of your master template.
              Download the .tex file and compile it on Overleaf for a perfect PDF.
            </p>
          </div>
          {ats_analysis?.overall_score && (
            <div className="text-center">
              <div className="text-5xl font-black" style={{ color: '#00d68f' }}>
                {ats_analysis.overall_score}
              </div>
              <div className="text-xs text-gray-400">ATS Score</div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-900/60 rounded-xl p-1 mb-8 border border-gray-800 overflow-x-auto">
          {TABS.map((t, i) => (
            <button
              key={t}
              onClick={() => setTab(i)}
              className={`flex-1 min-w-max px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                tab === i
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Edit success banner */}
        {editBanner && (
          <div className="mb-6 flex items-start justify-between gap-4 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-green-300">Resume updated successfully!</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  The LaTeX below reflects your latest edits. Copy or download it, paste into{' '}
                  <a href="https://www.overleaf.com" target="_blank" rel="noopener noreferrer" className="text-green-400 underline">Overleaf</a>
                  {' '}and click <strong className="text-white">Compile</strong> to get the updated PDF.
                </p>
              </div>
            </div>
            <button onClick={() => setEditBanner(false)} className="text-gray-500 hover:text-gray-300 shrink-0 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab content */}
        <div className="animate-fade-in">
          {tab === 0 && (
            <AtsAnalysis analysis={ats_analysis} />
          )}
          {tab === 1 && (
            <ResumePreview texContent={texContent} resumeData={aiResult} />
          )}
          {tab === 2 && (
            <BeforeAfter beforeAfter={before_after || ats_analysis?.before_after} />
          )}
          {tab === 3 && (
            <Downloads texContent={texContent} candidateName={name} />
          )}
          {tab === 4 && (
            <ReviewEdit
              texContent={texContent}
              appState={state}
              onUpdated={handleResumeUpdated}
            />
          )}
        </div>
      </div>
    </div>
  );
}
