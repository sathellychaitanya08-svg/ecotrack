import { useMemo } from 'react';
import { useActivities } from '../hooks/useActivities';
import { useGoals } from '../hooks/useGoals';
import { useInsights } from '../hooks/useInsights';
import { getCategoryColor, getCategoryLabel, type Category } from '../lib/carbon';
import {
  Leaf,
  TrendingDown,
  Target,
  Lightbulb,
  Footprints,
  Car,
  Zap,
  Utensils,
  ShoppingBag,
  Trash2,
} from 'lucide-react';

const categoryIcons: Record<string, React.ReactNode> = {
  transport: <Car className="w-4 h-4" />,
  energy: <Zap className="w-4 h-4" />,
  food: <Utensils className="w-4 h-4" />,
  shopping: <ShoppingBag className="w-4 h-4" />,
  waste: <Trash2 className="w-4 h-4" />,
};

export function Dashboard() {
  const { activities, loading: activitiesLoading } = useActivities();
  const { goals, loading: goalsLoading } = useGoals();
  const { insights, loading: insightsLoading } = useInsights();

  const stats = useMemo(() => {
    const totalCO2 = activities.reduce((sum, a) => sum + (a.co2_kg || 0), 0);
    const byCategory = activities.reduce((acc, a) => {
      acc[a.category] = (acc[a.category] || 0) + (a.co2_kg || 0);
      return acc;
    }, {} as Record<string, number>);

    const last7Days = activities.filter((a) => {
      const d = new Date(a.date);
      const daysAgo = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
      return daysAgo <= 7;
    });
    const weeklyCO2 = last7Days.reduce((sum, a) => sum + (a.co2_kg || 0), 0);

    const activeGoals = goals.filter((g) => !g.completed).length;
    const completedGoals = goals.filter((g) => g.completed).length;
    const unreadInsights = insights.filter((i) => !i.read).length;

    return { totalCO2, byCategory, weeklyCO2, activeGoals, completedGoals, unreadInsights };
  }, [activities, goals, insights]);

  const topCategories = useMemo(() => {
    return Object.entries(stats.byCategory)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [stats.byCategory]);

  const maxCategory = topCategories[0]?.[1] || 1;

  if (activitiesLoading || goalsLoading || insightsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Footprints className="w-5 h-5 text-emerald-600" />}
          label="Total CO2"
          value={`${stats.totalCO2.toFixed(1)} kg`}
          sublabel="All time"
          color="bg-emerald-50"
        />
        <StatCard
          icon={<TrendingDown className="w-5 h-5 text-blue-600" />}
          label="This Week"
          value={`${stats.weeklyCO2.toFixed(1)} kg`}
          sublabel="Last 7 days"
          color="bg-blue-50"
        />
        <StatCard
          icon={<Target className="w-5 h-5 text-amber-600" />}
          label="Active Goals"
          value={String(stats.activeGoals)}
          sublabel={`${stats.completedGoals} completed`}
          color="bg-amber-50"
        />
        <StatCard
          icon={<Lightbulb className="w-5 h-5 text-purple-600" />}
          label="Insights"
          value={String(stats.unreadInsights)}
          sublabel="Unread tips"
          color="bg-purple-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-600" />
            Emissions by Category
          </h2>
          {topCategories.length === 0 ? (
            <p className="text-gray-500 text-sm">No activities logged yet. Start tracking to see your breakdown.</p>
          ) : (
            <div className="space-y-4">
              {topCategories.map(([category, value]) => {
                const pct = maxCategory > 0 ? (value / maxCategory) * 100 : 0;
                const color = getCategoryColor(category as Category);
                return (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <span style={{ color }}>{categoryIcons[category]}</span>
                        {getCategoryLabel(category as Category)}
                      </div>
                      <span className="text-sm font-medium text-gray-900">{value.toFixed(1)} kg</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                      <div
                        className="h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Insights */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Recent Insights
          </h2>
          {insights.length === 0 ? (
            <p className="text-gray-500 text-sm">No insights yet. Log activities to get personalized tips.</p>
          ) : (
            <div className="space-y-3">
              {insights.slice(0, 4).map((insight) => (
                <div
                  key={insight.id}
                  className={`p-3 rounded-lg border transition-all ${
                    insight.read
                      ? 'bg-gray-50 border-gray-100'
                      : 'bg-amber-50 border-amber-100'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${insight.read ? 'bg-gray-300' : 'bg-amber-500'}`} />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{insight.title}</p>
                      <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{insight.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Goals Preview */}
      {goals.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-600" />
            Your Goals
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.slice(0, 3).map((goal) => (
              <div
                key={goal.id}
                className={`p-4 rounded-lg border transition-all ${
                  goal.completed
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className={`w-2 h-2 rounded-full ${goal.completed ? 'bg-emerald-500' : 'bg-amber-500'}`}
                  />
                  <span className={`text-sm font-medium ${goal.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                    {goal.title}
                  </span>
                </div>
                <p className="text-xs text-gray-500">Target: {goal.target_reduction_kg} kg CO2 reduction</p>
                {goal.deadline && (
                  <p className="text-xs text-gray-400 mt-1">Due: {new Date(goal.deadline).toLocaleDateString()}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sublabel,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sublabel: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>{icon}</div>
        <div>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className="text-xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
      <p className="text-xs text-gray-400">{sublabel}</p>
    </div>
  );
}
