import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import type { Activity } from '../types';

export function useActivities() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActivities = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setActivities(await api.get<Activity[]>('/api/activities'));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load activities');
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const addActivity = async (activity: Omit<Activity, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return { error: new Error('Not authenticated') };
    try {
      const data = await api.post<Activity>('/api/activities', { ...activity, user_id: user.id });
      setActivities((prev) => [data, ...prev]);
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Unable to save activity') };
    }
  };

  const deleteActivity = async (id: string) => {
    try {
      await api.delete<{ ok: boolean }>(`/api/activities/${id}`);
      setActivities((prev) => prev.filter((a) => a.id !== id));
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Unable to delete activity') };
    }
  };

  return { activities, loading, error, addActivity, deleteActivity, refresh: fetchActivities };
}
