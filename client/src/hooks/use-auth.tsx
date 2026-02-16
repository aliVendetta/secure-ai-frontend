import { useState, useEffect, createContext, useContext } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@shared/routes';
import { useLocation } from 'wouter';

interface AuthContextType {
  apiKey: string | null;
  login: (key: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [apiKey, setApiKey] = useState<string | null>(localStorage.getItem('x-api-key'));
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();

  const loginMutation = useMutation({
    mutationFn: async (key: string) => {
      // In a real app, we might hit a specific validate endpoint. 
      // Based on specs, we can try to fetch cameras or use the validate endpoint if available.
      // The schema mentions /api/validate-key
      const res = await fetch(api.auth.validate.path, {
        method: api.auth.validate.method,
        headers: { 
          'Content-Type': 'application/json',
          // Temporarily pass key in header for validation if needed, or just body
        },
        body: JSON.stringify({ apiKey: key })
      });

      if (!res.ok) throw new Error('Invalid API Key');
      return await res.json();
    },
    onSuccess: (_, key) => {
      localStorage.setItem('x-api-key', key);
      setApiKey(key);
      setLocation('/dashboard');
    },
  });

  const logout = () => {
    localStorage.removeItem('x-api-key');
    setApiKey(null);
    setLocation('/');
  };

  // Intercept fetch requests to add API key
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const [resource, config] = args;
      const key = localStorage.getItem('x-api-key');
      
      if (key) {
        const newConfig = {
          ...config,
          headers: {
            ...config?.headers,
            'x-api-key': key,
          },
        };
        return originalFetch(resource, newConfig);
      }
      return originalFetch(resource, config);
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ apiKey, login: loginMutation.mutateAsync, logout, isLoading: loginMutation.isPending }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
