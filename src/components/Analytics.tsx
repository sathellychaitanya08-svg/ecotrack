import { useMemo } from 'react';
import { useActivities } from '../hooks/useActivities';
import { getCategoryColor, getCategoryLabel, type Category } from '../lib/carbon';
import { BarChart3, TrendingUp, Calendar } from 'lucide-react';

export function Analytics() {
  const { activities, loading } = useActivities();

  const dailyData = useMemo(() => {
    const map = new Map<string, number>();
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      map.set(d.toISOString().split('T')[0], 0);
    }
    activities.forEach((a) => {
      const val = map.get(a.date) || 0;
      map.set(a.date, val + (a.co2_kg || 0));
    });
    return Array.from(map.entries()).map(([date, value]) => ({ date, value }));
  }, [activities]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    activities.forEach((a) => {
      map[a.category] = (map[a.category] || 0) + (a.co2_kg || 0);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [activities]);

  const maxDaily = Math.max(...dailyData.map((d) => d.value), 1);
  const maxCategory = Math.max(...categoryBreakdown.map((c) => c[1]), 1);

  const totalCO2 = activities.reduce((sum, a) => sum + (a.co2_kg || 0), 0);
  const avgDaily = totalCO2 / Math.max(dailyData.length, 1);
  const bestDay = dailyData.reduce((best, d) => (d.value < best.value ? d : best), dailyData[0] || { date: '', value: 0 });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-emerald-600" />
        Analytics
      </h2>

      {activities.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
          <TrendingUp className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No data to analyze yet.</p>
          <p className="text-gray-400 text-sm mt-1">Log activities to see your carbon trends.</p>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-xs text-gray-500 font-medium">Total Emissions</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{totalCO2.toFixed(1)} <span className="text-sm font-normal text-gray-500">kg CO2</span></p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-xs text-gray-500 font-medium">Daily Average</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{avgDaily.toFixed(1)} <span className="text-sm font-normal text-gray-500">kg CO2</span></p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-xs text-gray-500 font-medium">Best Day</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{bestDay.value.toFixed(1)} <span className="text-sm font-normal text-gray-500">kg</span></p>
              <p className="text-xs text-gray-400">{bestDay.date ? new Date(bestDay.date).toLocaleDateString() : '—'}</p>
            </div>
          </div>

          {/* Daily Bar Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              Daily Emissions (Last 30 Days)
            </h3>
            <div className="flex items-end gap-1 h-40 overflow-x-auto">
              {dailyData.map((d) => {
                const height = maxDaily > 0 ? (d.value / maxDaily) * 100 : 0;
                return (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-1 min-w-[8px]">
                    <div
                      className="w-full bg-emerald-400 rounded-t transition-all duration-300 hover:bg-emerald-500"
                      style={{ height: `${Math.max(height, 2)}%` }}
                      title={`${d.date}: ${d.value.toFixed(2)} kg CO2`}
                    />
                    {dailyData.length <= 14 && (
                      <span className="text-[9px] text-gray-400 rotate-0">
                        {new Date(d.date).getDate()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Emissions by Category</h3>
            <div className="space-y-4">
              {categoryBreakdown.map(([category, value]) => {
                const pct = maxCategory > 0 ? (value / maxCategory) * 100 : 0;
                const color = getCategoryColor(category as Category);
                return (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{getCategoryLabel(category as Category)}</span>
                      <span className="text-sm font-medium text-gray-900">{value.toFixed(1)} kg ({((value / totalCO2) * 100).toFixed(0)}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3">
                      <div
                        className="h-3 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
