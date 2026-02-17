import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

interface Alert {
  id: number;
  created_at: string;
  camera_name: string;
  image_url: string;
}

const API_KEY = typeof window !== 'undefined' ? localStorage.getItem('x-api-key') : null;

export function useAlerts() {
  return useQuery<Alert[]>({
    queryKey: [api.alerts.list.path],
    queryFn: async () => {
      const res = await fetch(api.alerts.list.path, {
        headers: {
          'X-API-Key': API_KEY || '',
          'Content-Type': 'application/json',
        },
      });

      if (res.status === 401) {
        throw new Error("Invalid or missing API key");
      }

      if (!res.ok) throw new Error("Failed to fetch alerts");

      const data = await res.json();
      return data;
    },
    refetchInterval: 30000,
    enabled: !!API_KEY,
  });
}