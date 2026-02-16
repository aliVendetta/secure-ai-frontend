import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertCamera } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useCameras() {
  return useQuery({
    queryKey: [api.cameras.list.path],
    queryFn: async () => {
      const res = await fetch(api.cameras.list.path);
      if (!res.ok) throw new Error("Failed to fetch cameras");
      return api.cameras.list.responses[200].parse(await res.json());
    },
    refetchInterval: 10000, // Refresh status every 10s
  });
}

export function useCamera(id: number) {
  return useQuery({
    queryKey: [api.cameras.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.cameras.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch camera details");
      return api.cameras.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useAddCamera() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertCamera) => {
      const res = await fetch(api.cameras.create.path, {
        method: api.cameras.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create camera");
      }
      return api.cameras.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cameras.list.path] });
      toast({
        title: "Success",
        description: "Camera added successfully",
      });
    },
    onError: (error) => {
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
      const url = buildUrl(api.cameras.delete.path, { id });
      const res = await fetch(url, { method: api.cameras.delete.method });
      if (!res.ok) throw new Error("Failed to delete camera");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cameras.list.path] });
      toast({
        title: "Deleted",
        description: "Camera removed from dashboard",
      });
    },
  });
}
