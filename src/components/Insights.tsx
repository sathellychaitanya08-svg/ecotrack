import { useInsights } from '../hooks/useInsights';
import { Lightbulb, CheckCircle, Trophy, Milestone, Eye } from 'lucide-react';

export function Insights() {
  const { insights, loading, markAsRead } = useInsights();

  const getIcon = (type: string) => {
    switch (type) {
      case 'achievement':
        return <Trophy className="w-5 h-5 text-amber-500" />;
      case 'milestone':
        return <Milestone className="w-5 h-5 text-blue-500" />;
      default:
        return <Lightbulb className="w-5 h-5 text-emerald-500" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'achievement':
        return 'bg-amber-50 border-amber-100';
      case 'milestone':
        return 'bg-blue-50 border-blue-100';
      default:
        return 'bg-emerald-50 border-emerald-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">Insights & Tips</h2>

      {insights.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
          <Lightbulb className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No insights yet.</p>
          <p className="text-gray-400 text-sm mt-1">Log activities to receive personalized tips and achievements.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className={`rounded-xl border p-5 transition-all ${getBgColor(insight.type)} ${
                insight.read ? 'opacity-70' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{getIcon(insight.type)}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">{insight.title}</h3>
                    {!insight.read && (
                      <button
                        onClick={() => markAsRead(insight.id)}
                        className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3 h-3" />
                        Mark read
                      </button>
                    )}
                    {insight.read && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Read
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(insight.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
