import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};

export const authApi = {
  getSession: async () => (await client.auth.getSession()).data.session,
  signIn: (email, password) => client.auth.signInWithPassword({ email, password }).then(unwrap),
  signUp: (email, password) => client.auth.signUp({ email, password }).then(unwrap),
  signOut: () => client.auth.signOut(),
};

export const subjectsApi = {
  list: () => client.from('subjects').select().order('created_at').then(unwrap),
  add: (name, color) => client.from('subjects').insert({ name, color }).select().single().then(unwrap),
  remove: (id) => client.from('subjects').delete().eq('id', id).then(unwrap),
};

export const classesApi = {
  list: () => client.from('classes').select().order('date').then(unwrap),
  addMany: (rows) => client.from('classes').insert(rows).select().then(unwrap),
  setStatus: (id, status) => client.from('classes').update({ status }).eq('id', id).then(unwrap),
  remove: (id) => client.from('classes').delete().eq('id', id).then(unwrap),
};

// Ustawienia użytkownika: widoczne dni tygodnia (domyślnie i wyjątki dla pojedynczych miesięcy).
export const profileApi = {
  // Zwraca { visible_days, month_overrides } albo null, jeśli użytkownik nie ma jeszcze wiersza.
  getSettings: () => client.from('profiles').select('visible_days, month_overrides').maybeSingle().then(unwrap),

  updateSettings: async ({ visibleDays, monthOverrides }) => {
    const { data: { user } } = await client.auth.getUser();
    if (!user) return;
    return client
      .from('profiles')
      .upsert({ id: user.id, visible_days: visibleDays, month_overrides: monthOverrides })
      .then(unwrap);
  },
};
