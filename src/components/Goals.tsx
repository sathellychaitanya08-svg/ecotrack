import { useState } from 'react';
import { useGoals } from '../hooks/useGoals';
import { Target, Plus, Check, Trash2, Calendar } from 'lucide-react';

export function Goals() {
  const { goals, loading, addGoal, toggleGoal, deleteGoal } = useGoals();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !target) return;
    setSubmitting(true);
    await addGoal({
      title,
      target_reduction_kg: parseFloat(target),
      deadline: deadline || undefined,
    });
    setSubmitting(false);
    setShowForm(false);
    setTitle('');
    setTarget('');
    setDeadline('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Reduction Goals</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Goal Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="e.g. Reduce car travel by 50%"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target (kg CO2)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="100"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline (optional)</label>
            <div className="relative max-w-xs">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Create Goal'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600" />
        </div>
      ) : goals.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
          <Target className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No goals set yet.</p>
          <p className="text-gray-400 text-sm mt-1">Set goals to track your carbon reduction progress.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((goal) => (
            <div
              key={goal.id}
              className={`bg-white rounded-xl shadow-sm border p-5 transition-all ${
                goal.completed ? 'border-emerald-200 bg-emerald-50/50' : 'border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleGoal(goal.id, !goal.completed)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      goal.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-gray-300 hover:border-emerald-400'
                    }`}
                  >
                    {goal.completed && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <h3
                    className={`font-medium text-sm ${
                      goal.completed ? 'line-through text-gray-400' : 'text-gray-900'
                    }`}
                  >
                    {goal.title}
                  </h3>
                </div>
                <button
                  onClick={() => deleteGoal(goal.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500">Target reduction: <span className="font-medium text-gray-700">{goal.target_reduction_kg} kg CO2</span></p>
                {goal.deadline && (
                  <p className="text-xs text-gray-500">Due: {new Date(goal.deadline).toLocaleDateString()}</p>
                )}
              </div>
              {goal.completed && (
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
                  <Check className="w-3 h-3" />
                  Achieved
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
