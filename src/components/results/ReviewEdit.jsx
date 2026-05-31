import { useState } from 'react';
import { Wand2, AlertCircle, CheckCircle, Clock, Key } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import { reviewResume } from '../../lib/ai/gemini.js';

export default function ReviewEdit({ texContent, appState, onUpdated }) {
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [keyMsg, setKeyMsg] = useState('');
  const [history, setHistory] = useState([]);

  async function handleApply() {
    if (!feedback.trim() || loading) return;
    setLoading(true);
    setError(null);
    const entry = feedback.trim();

    try {
      const newTex = await reviewResume({
        texContent,
        feedback: entry,
        provider: appState.provider,
        groqApiKeys: appState.groqApiKeys || [],
        groqApiKey: '',
        groqModel: appState.groqModel,
        geminiApiKeys: appState.geminiApiKeys || [],
        geminiApiKey: '',
        geminiModel: appState.geminiModel,
        onProgress: (event, msg) => {
          if (event === 'key_switch') {
            setKeyMsg(msg);
            setTimeout(() => setKeyMsg(''), 5000);
          }
        },
      });

      setHistory((prev) => [{ text: entry, ts: Date.now() }, ...prev]);
      setFeedback('');
      onUpdated(newTex);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleApply();
  }

  return (
    <div className="space-y-6">
      <Card glow>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-primary-400" />
            Request Changes
          </CardTitle>
          <p className="text-sm text-gray-400 mt-1">
            Describe what to change — the AI edits the LaTeX directly and updates the resume instantly.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              rows={4}
              placeholder={
                'Examples:\n' +
                '• "Make the Trovex bullets shorter and more concise"\n' +
                '• "Add more emphasis on the hackathon win in WildGuard"\n' +
                '• "Remove the Tournamax internship entirely"\n' +
                '• "Combine the last two Rudrax bullets into one"'
              }
              className="w-full px-4 py-3 rounded-xl bg-gray-800/60 border border-gray-700 text-white placeholder-gray-600 text-sm resize-none focus:outline-none focus:border-primary-500/60 transition-colors disabled:opacity-50"
            />

            {keyMsg && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary-500/10 border border-primary-500/30">
                <Key className="w-4 h-4 text-primary-400 shrink-0" />
                <p className="text-xs text-primary-300">{keyMsg}</p>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}

            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-600">Ctrl + Enter to apply</p>
              <Button
                onClick={handleApply}
                disabled={!feedback.trim() || loading}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Editing LaTeX…
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    Apply Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="w-4 h-4 text-gray-400" />
              Revision History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2">
              {history.map((item, i) => (
                <li key={item.ts} className="flex items-start gap-3 text-sm">
                  <span className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-primary-500/20 text-primary-400 text-xs font-bold">
                    {history.length - i}
                  </span>
                  <span className="text-gray-300 pt-0.5">{item.text}</span>
                  <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5 ml-auto" />
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
