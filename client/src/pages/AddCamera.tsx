import { useState } from "react";
import { Layout } from "@/components/ui/Layout";
import { useAddCamera } from "@/hooks/use-cameras";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Camera, Radio, Save, ArrowLeft } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "wouter";

const formSchema = z.object({
  camera_name: z.string().min(2, "Camera name must be at least 2 characters"),
  rtsp_url: z.string().startsWith("rtsp://", "URL must start with rtsp://"),
});

type FormValues = z.infer<typeof formSchema>;

export default function AddCamera() {
  const [, setLocation] = useLocation();
  const addCamera = useAddCamera();

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      camera_name: "",
      rtsp_url: "",
    }
  });

  const onSubmit = async (data: FormValues) => {
    try {
      // Data already matches backend: { camera_name, rtsp_url }
      await addCamera.mutateAsync(data);
      setLocation("/dashboard");
    } catch (error) {
      // Error handled by mutation hook
      console.error("Failed to add camera:", error);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden"
        >
          {/* Decorative glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[100px] pointer-events-none" />

          <div className="flex items-start gap-6 mb-10 relative z-10">
            <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20">
              <Camera className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Add New Camera</h1>
              <p className="text-muted-foreground">Configure a new RTSP stream for monitoring.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 relative z-10">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400 uppercase tracking-wider ml-1">
                Camera Name
              </label>
              <input
                {...register("camera_name")}  // Changed from "name" to "camera_name"
                placeholder="e.g. Front Door, Warehouse A"
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-5 py-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
              />
              {errors.camera_name && (
                <span className="text-sm text-red-400 ml-1">{errors.camera_name.message}</span>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400 uppercase tracking-wider ml-1">
                RTSP Stream URL
              </label>
              <div className="relative">
                <Radio className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  {...register("rtsp_url")}  // Changed to match backend
                  placeholder="rtsp://admin:password@192.168.1.100:554/stream"
                  className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl pl-14 pr-5 py-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all font-mono text-sm"
                />
              </div>
              {errors.rtsp_url && (
                <span className="text-sm text-red-400 ml-1">{errors.rtsp_url.message}</span>
              )}
              <p className="text-xs text-muted-foreground ml-1">
                Must be a valid RTSP connection string accessible by the server.
              </p>
            </div>

            <div className="pt-4 flex gap-4">
              <Link href="/dashboard" className="flex-1">
                <button
                  type="button"
                  className="w-full px-6 py-4 rounded-xl font-semibold border border-zinc-700 text-zinc-300 hover:bg-zinc-800 transition-all"
                >
                  Cancel
                </button>
              </Link>
              <button
                type="submit"
                disabled={addCamera.isPending}
                className="flex-[2] px-6 py-4 rounded-xl font-semibold bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-primary/20 hover:shadow-primary/30 flex items-center justify-center gap-2"
              >
                {addCamera.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Connecting...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" /> Save Configuration
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </Layout>
  );
}