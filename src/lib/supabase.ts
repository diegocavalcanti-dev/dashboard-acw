import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'technician';
  created_at: string;
};

export type Technician = {
  id: string;
  user_id: string | null;
  full_name: string;
  team: string;
  monthly_goal: number;
  bonus_per_installation: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Installation = {
  id: string;
  technician_id: string;
  installation_date: string;
  client_name: string;
  status: 'Concluída' | 'Retrabalho' | 'Retorno';
  notes: string;
  created_at: string;
  created_by: string | null;
};
