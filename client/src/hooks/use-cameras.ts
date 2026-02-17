import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

interface Camera {
  id: number;
  camera_name: string;
  rtsp_url: string;
  created_at?: string;
}

interface AddCameraRequest {
  camera_name: string;
  rtsp_url: string;
}

export function useCameras() {
  return useQuery<Camera[]>({
    queryKey: ['cameras'],
    queryFn: async () => {
      const res = await fetch(api.cameras.list.path, {
        headers: {
          'x-api-key': localStorage.getItem('x-api-key') || '',
        },
      });
      if (!res.ok) throw new Error("Failed to fetch cameras");
      return res.json();
    },
    refetchInterval: 10000,
  });
}

export function useAddCamera() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { camera_name: string; rtsp_url: string }) => {
      const res = await fetch(api.cameras.create.path, {
        method: api.cameras.create.method,
        headers: {
          "Content-Type": "application/json",
          'x-api-key': localStorage.getItem('x-api-key') || '',
        },
        body: JSON.stringify({
          camera_name: data.camera_name,
          rtsp_url: data.rtsp_url
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Failed to create camera");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      toast({
        title: "Success",
        description: "Camera added successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteCamera() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      // Call the function to get the endpoint config
      const deleteConfig = api.cameras.delete(id);

      const res = await fetch(deleteConfig.path, {
        method: deleteConfig.method,
        headers: {
          'x-api-key': localStorage.getItem('x-api-key') || '',
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: 'Failed to delete camera' }));
        throw new Error(error.detail || "Failed to delete camera");
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cameras'] });
      toast({
        title: "Deleted",
        description: "Camera removed from dashboard",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}