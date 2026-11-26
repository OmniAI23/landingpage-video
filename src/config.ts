
// App configuration, fetched at runtime
interface AppConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  apiUrl: string;
}

let config: AppConfig | null = null;

export const loadConfig = async () => {
  if (config) {
    return;
  }

  // 1. Try to load from Next.js Public Env
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    console.log("Configuration loaded from Environment Variables.");
    
    // For Production/Cloud Run: We leave NEXT_PUBLIC_API_URL empty.
    // This forces the app to use relative paths (/api/...) which are 
    // handled by our catch-all proxy route with a 300s maxDuration.
    const envApiUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
    
    config = {
      supabaseUrl: supabaseUrl,
      supabaseAnonKey: supabaseAnonKey,
      apiUrl: envApiUrl,
    };
    console.log("Using API URL:", config.apiUrl || "(relative proxy via route.ts)");
    return;
  }

  // 2. Fallback: Try to fetch from backend (Production / SSR)
  console.log("Environment variables missing. Attempting to fetch config from server...");
  try {
    const response = await fetch('/api/config');
    if (!response.ok) {
      throw new Error(`Server returned ${response.status} ${response.statusText}`);
    }
    const fetchedConfig = await response.json();
    
    if (!fetchedConfig.supabaseUrl || !fetchedConfig.supabaseAnonKey) {
        throw new Error("Fetched config is missing keys.");
    }

    config = {
      ...fetchedConfig,
      apiUrl: (fetchedConfig.apiUrl || '').replace(/\/+$/, ''),
    };
    console.log("Runtime config loaded from server.");
  } catch (error) {
    console.error("CRITICAL: Failed to load configuration.", error);
  }
};

export const getConfig = (): AppConfig => {
  if (!config) {
    return { supabaseUrl: '', supabaseAnonKey: '', apiUrl: '' };
  }
  return config;
};
