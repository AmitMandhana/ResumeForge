import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card.jsx';
import { ArrowRight } from 'lucide-react';

export default function BeforeAfter({ beforeAfter }) {
  if (!beforeAfter || beforeAfter.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Before vs After</CardTitle>
        <p className="text-sm text-gray-400 mt-1">
          See exactly how your bullets were transformed by the AI.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {beforeAfter.map((item, i) => (
            <div key={i} className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
              <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20">
                <p className="text-xs font-semibold text-red-400 mb-2 uppercase tracking-wide">Before</p>
                <p className="text-sm text-gray-300 leading-relaxed">{item.before}</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-600 hidden md:block shrink-0" />
              <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/20">
                <p className="text-xs font-semibold text-green-400 mb-2 uppercase tracking-wide">After</p>
                <p className="text-sm text-gray-300 leading-relaxed">{item.after}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
