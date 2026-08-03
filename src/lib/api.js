import { supabase } from './supabase';

export const apiFetch = async (url, options = {}) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token || 'mocktoken';

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    return response;
  } catch (error) {
    console.error('API Fetch error:', error);
    throw error;
  }
};
