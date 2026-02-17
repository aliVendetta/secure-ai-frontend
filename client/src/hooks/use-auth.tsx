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
  const [, setLocation] = useLocation();

  const loginMutation = useMutation({
    mutationFn: async (key: string) => {
      const res = await fetch(api.auth.validate.path, {
        method: api.auth.validate.method,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,  // Send API key in header
        },
        // Send empty body since backend doesn't need it
        body: JSON.stringify({})
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: 'Invalid API Key' }));
        throw new Error(errorData.detail || 'Invalid API Key');
      }

      return await res.json();
    },
    onSuccess: (_, key) => {
      localStorage.setItem('x-api-key', key);
      setApiKey(key);
      setLocation('/dashboard');
    },
    onError: (error) => {
      console.error('Login failed:', error);
    }
  });

  const logout = () => {
    localStorage.removeItem('x-api-key');
    setApiKey(null);
    setLocation('/');
  };

  // Intercept fetch requests to add API key to all subsequent requests
  useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
      const [resource, config = {}] = args;
      const key = localStorage.getItem('x-api-key');

      if (key && !(resource.toString().includes('/api/validate-key') && config.method === 'POST')) {
        const newConfig = {
          ...config,
          headers: {
            'Content-Type': 'application/json',
            ...config.headers,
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
    <AuthContext.Provider value={{
      apiKey,
      login: loginMutation.mutateAsync,
      logout,
      isLoading: loginMutation.isPending
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}