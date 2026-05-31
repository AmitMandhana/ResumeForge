import { Download, Copy, ExternalLink, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';

export default function Downloads({ texContent, candidateName }) {
  const [copied, setCopied] = useState(false);

  function downloadTex() {
    const filename = candidateName
      ? `${candidateName.replace(/\s+/g, '_')}_Resume.tex`
      : 'resume.tex';
    const blob = new Blob([texContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('LaTeX file downloaded!');
  }

  async function copyTex() {
    await navigator.clipboard.writeText(texContent);
    setCopied(true);
    toast.success('LaTeX copied to clipboard!');
    setTimeout(() => setCopied(false), 3000);
  }

  return (
    <Card glow>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="w-5 h-5 text-primary-400" />
          Download Your Resume
        </CardTitle>
        <p className="text-sm text-gray-400 mt-1">
          Download the LaTeX file and compile it into a perfect PDF using Overleaf (free).
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <button
            onClick={downloadTex}
            className="flex items-center gap-3 p-5 rounded-xl border border-primary-500/30 bg-primary-500/5 hover:bg-primary-500/10 transition-colors text-left group"
          >
            <div className="p-3 bg-primary-500/20 rounded-xl group-hover:bg-primary-500/30 transition-colors">
              <Download className="w-6 h-6 text-primary-400" />
            </div>
            <div>
              <p className="text-white font-semibold">Download .tex</p>
              <p className="text-sm text-gray-400">LaTeX source file</p>
            </div>
          </button>

          <button
            onClick={copyTex}
            className="flex items-center gap-3 p-5 rounded-xl border border-gray-700 bg-gray-800/40 hover:bg-gray-800/80 transition-colors text-left group"
          >
            <div className="p-3 bg-gray-700/60 rounded-xl group-hover:bg-gray-700 transition-colors">
              {copied ? (
                <CheckCircle className="w-6 h-6 text-green-400" />
              ) : (
                <Copy className="w-6 h-6 text-gray-400" />
              )}
            </div>
            <div>
              <p className="text-white font-semibold">{copied ? 'Copied!' : 'Copy LaTeX'}</p>
              <p className="text-sm text-gray-400">Copy to clipboard</p>
            </div>
          </button>
        </div>

        {/* Overleaf instructions */}
        <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/20">
          <div className="flex items-start gap-3">
            <ExternalLink className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-orange-300 mb-2">Get Your PDF via Overleaf (Free)</p>
              <ol className="text-sm text-gray-400 space-y-1 list-decimal list-inside">
                <li>Download the .tex file above</li>
                <li>Go to <span className="text-orange-300 font-medium">overleaf.com</span> (free account)</li>
                <li>Click <strong className="text-white">New Project</strong> → <strong className="text-white">Upload Project</strong></li>
                <li>Upload the .tex file</li>
                <li>Click <strong className="text-white">Compile</strong> → Download PDF</li>
              </ol>
              <a
                href="https://www.overleaf.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-3 text-sm text-orange-400 hover:text-orange-300 font-medium transition-colors"
              >
                Open Overleaf <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
