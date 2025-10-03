// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

// Import AsyncStorage only in native
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;


const isNative = Platform.OS === 'ios' || Platform.OS === 'android';

const storage = isNative
  ? AsyncStorage
  : typeof window !== 'undefined'
  ? window.localStorage
  : undefined;
  
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: isNative ? AsyncStorage : localStorage, // use web storage fallback
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true, // needed for web OAuth redirect
  },
});
