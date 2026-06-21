import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import type { Insight } from '../types';

export function useInsights() {
  const { user } = useAuth();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInsights = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setInsights(await api.get<Insight[]>('/api/insights'));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  const markAsRead = async (id: string) => {
    try {
      await api.patch<Insight>(`/api/insights/${id}`, { read: true });
      setInsights((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Unable to update insight') };
    }
  };

  const addInsight = async (insight: Omit<Insight, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return { error: new Error('Not authenticated') };
    try {
      const data = await api.post<Insight>('/api/insights', { ...insight, user_id: user.id });
      setInsights((prev) => [data, ...prev]);
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Unable to save insight') };
    }
  };

  return { insights, loading, markAsRead, addInsight, refresh: fetchInsights };
}
