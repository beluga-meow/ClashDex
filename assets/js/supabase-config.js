window.supabaseClient = window.supabase && window.supabase.createClient(
  "https://hrloxvshgehvkmpnnbyz.supabase.co",
  "sb_publishable_eIE7cZwu8FE1727c-Vd1KA_v2CRIYX2",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: window.localStorage
    }
  }
);
