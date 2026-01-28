
import { createClient } from '@supabase/supabase-js';

// Na Vercel, as variáveis de ambiente são acessadas via process.env.
// Certifique-se de configurar VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no painel da Vercel.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('ERRO CRÍTICO: Variáveis de ambiente do Supabase não encontradas.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
