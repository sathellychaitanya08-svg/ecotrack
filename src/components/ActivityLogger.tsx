import { useState } from 'react';
import { useActivities } from '../hooks/useActivities';
import { calculateCO2, getFactorsByCategory, getCategoryLabel, getCategoryColor, type Category } from '../lib/carbon';
import { Plus, Minus, Calendar, StickyNote, Car, Zap, Utensils, ShoppingBag, Trash2 } from 'lucide-react';

const categoryIcons: Record<Category, React.ReactNode> = {
  transport: <Car className="w-4 h-4" />,
  energy: <Zap className="w-4 h-4" />,
  food: <Utensils className="w-4 h-4" />,
  shopping: <ShoppingBag className="w-4 h-4" />,
  waste: <Trash2 className="w-4 h-4" />,
};

export function ActivityLogger() {
  const { activities, loading, addActivity, deleteActivity } = useActivities();
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState<Category>('transport');
  const [activityType, setActivityType] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const factors = getFactorsByCategory(category);
  const selectedFactor = factors.find((f) => f.activityType === activityType);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFactor || !amount) return;

    setSubmitting(true);
    const co2 = calculateCO2(activityType, parseFloat(amount));
    await addActivity({
      category,
      activity_type: activityType,
      amount: parseFloat(amount),
      unit: selectedFactor.unit,
      co2_kg: co2,
      date,
      notes: notes || undefined,
    });
    setSubmitting(false);
    setShowForm(false);
    setAmount('');
    setNotes('');
    setActivityType('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Activity Log</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {showForm ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Log Activity'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <div className="grid grid-cols-5 gap-2">
                {(['transport', 'energy', 'food', 'shopping', 'waste'] as Category[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setActivityType('');
                    }}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-xs transition-all ${
                      category === cat
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    {categoryIcons[cat]}
                    <span className="hidden sm:inline">{getCategoryLabel(cat)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Activity</label>
              <select
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                required
              >
                <option value="">Select activity...</option>
                {factors.map((f) => (
                  <option key={f.activityType} value={f.activityType}>
                    {f.label} ({f.factor} kg CO2/{f.unit})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount ({selectedFactor?.unit || 'units'})
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="0.00"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estimated CO2
              </label>
              <div className="px-3 py-2 bg-gray-50 rounded-lg text-sm text-gray-700 font-medium">
                {selectedFactor && amount
                  ? `${calculateCO2(activityType, parseFloat(amount)).toFixed(2)} kg`
                  : '—'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
            <div className="relative">
              <StickyNote className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                rows={2}
                placeholder="Add any details..."
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !activityType || !amount}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Save Activity'}
          </button>
        </form>
      )}

      {/* Activity List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600" />
          </div>
        ) : activities.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">No activities logged yet.</p>
            <p className="text-gray-400 text-sm mt-1">Click "Log Activity" to start tracking.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white"
                    style={{ backgroundColor: getCategoryColor(activity.category as Category) }}
                  >
                    {categoryIcons[activity.category as Category]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {activity.activity_type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                    </p>
                    <p className="text-xs text-gray-500">
                      {activity.amount} {activity.unit} · {new Date(activity.date).toLocaleDateString()}
                      {activity.notes && ` · ${activity.notes}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-gray-900">
                    {activity.co2_kg.toFixed(2)} kg CO2
                  </span>
                  <button
                    onClick={() => deleteActivity(activity.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
