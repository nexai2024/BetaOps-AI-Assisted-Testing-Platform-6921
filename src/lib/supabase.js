import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isMock = !supabaseUrl || supabaseUrl.includes('your-project.supabase.co') || !supabaseAnonKey;

// Mock Supabase client for seamless local/offline development
const createMockSupabase = () => {
  return {
    auth: {
      getSession: async () => {
        const mockUser = { id: 'cmsbmf4lm0000yw6pfca6dt5s', email: 'demo@betaops.dev', user_metadata: { name: 'Demo User' } };
        return { data: { session: { user: mockUser, access_token: 'mocktoken' } } };
      },
      onAuthStateChange: (callback) => {
        const mockUser = { id: 'cmsbmf4lm0000yw6pfca6dt5s', email: 'demo@betaops.dev', user_metadata: { name: 'Demo User' } };
        // Trigger initial auth state change
        setTimeout(() => {
          callback('SIGNED_IN', { user: mockUser, access_token: 'mocktoken' });
        }, 10);
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      signInWithPassword: async ({ email, password }) => {
        if (email === 'demo@betaops.dev' && password === 'demo123') {
          const mockUser = { id: 'cmsbmf4lm0000yw6pfca6dt5s', email: 'demo@betaops.dev', user_metadata: { name: 'Demo User' } };
          return { data: { user: mockUser, session: { user: mockUser, access_token: 'mocktoken' } }, error: null };
        }
        return { data: { user: null, session: null }, error: { message: 'Invalid credentials' } };
      },
      signUp: async ({ email, password }) => {
        const mockUser = { id: 'mock-user-id', email, user_metadata: { name: email.split('@')[0] } };
        return { data: { user: mockUser, session: { user: mockUser, access_token: 'mocktoken' } }, error: null };
      },
      signOut: async () => {
        return { error: null };
      },
    },
    storage: {
      from: () => ({
        upload: async (path, body, options) => {
          return { data: { path }, error: null };
        },
        getPublicUrl: (path) => {
          return { data: { publicUrl: `/uploads/${path}` } };
        }
      })
    }
  };
};

export const supabase = isMock
  ? createMockSupabase()
  : createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    });
