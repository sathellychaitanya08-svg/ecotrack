import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import type { Goal } from '../types';

export function useGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGoals = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setGoals(await api.get<Goal[]>('/api/goals'));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const addGoal = async (goal: Omit<Goal, 'id' | 'user_id' | 'created_at' | 'completed'>) => {
    if (!user) return { error: new Error('Not authenticated') };
    try {
      const data = await api.post<Goal>('/api/goals', { ...goal, user_id: user.id });
      setGoals((prev) => [data, ...prev]);
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Unable to save goal') };
    }
  };

  const toggleGoal = async (id: string, completed: boolean) => {
    try {
      await api.patch<Goal>(`/api/goals/${id}`, { completed });
      setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, completed } : g)));
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Unable to update goal') };
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      await api.delete<{ ok: boolean }>(`/api/goals/${id}`);
      setGoals((prev) => prev.filter((g) => g.id !== id));
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Unable to delete goal') };
    }
  };

  return { goals, loading, addGoal, toggleGoal, deleteGoal, refresh: fetchGoals };
}
