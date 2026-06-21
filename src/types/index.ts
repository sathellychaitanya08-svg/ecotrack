export interface Activity {
  id: string;
  user_id: string;
  category: string;
  activity_type: string;
  amount: number;
  unit: string;
  co2_kg: number;
  date: string;
  notes?: string;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  target_reduction_kg: number;
  deadline?: string;
  completed: boolean;
  created_at: string;
}

export interface Insight {
  id: string;
  user_id: string;
  type: 'tip' | 'achievement' | 'milestone';
  title: string;
  description: string;
  read: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  display_name?: string;
  baseline_footprint: number;
  created_at: string;
}
