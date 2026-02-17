import { useState } from "react";
import { Layout } from "@/components/ui/Layout";
import { WebRTCPlayer } from "@/components/WebRTCPlayer";
import { useCameras, useDeleteCamera } from "@/hooks/use-cameras";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Trash2, 
  Wifi, 
  WifiOff, 
  Maximize2, 
  Activity,
  MoreVertical,
  Plus
} from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Dashboard() {
  const { data: cameras, isLoading, error } = useCameras();
  const deleteCameraMutation = useDeleteCamera();
  const [selectedCameraId, setSelectedCameraId] = useState<number | null>(null);
  const [expandedCamera, setExpandedCamera] = useState<number | null>(null);

  if (isLoading) {
    return (
      <Layout>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="aspect-video bg-white/5 rounded-2xl animate-pulse border border-white/5" />
          ))}
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
          <div className="p-4 bg-red-500/10 rounded-full">
            <WifiOff className="w-12 h-12 text-red-400" />
          </div>
          <h2 className="text-xl font-semibold text-white">Connection Error</h2>
          <p className="text-muted-foreground max-w-sm">
            Could not retrieve camera feeds. Please check your network connection and API key permissions.
          </p>
        </div>
      </Layout>
    );
  }

  if (!cameras || cameras.length === 0) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />
            <div className="relative p-6 glass-card rounded-3xl border border-white/10">
              <Activity className="w-12 h-12 text-blue-400" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">No Cameras Connected</h2>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Get started by adding your first RTSP stream to the dashboard.
            </p>
          </div>
          <Link href="/add-camera">
            <button className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-all shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5">
              <Plus className="w-4 h-4" />
              Add Camera
            </button>
          </Link>
        </div>
      </Layout>
    );
  }

  const expandedCameraData = cameras.find(c => c.id === expandedCamera);

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Live Feeds</h1>
          <p className="text-muted-foreground mt-1">Monitoring {cameras.length} active devices</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            System Operational
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence>
          {cameras.map((camera) => (
            <motion.div
              key={camera.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              layout
              className="group relative bg-card border border-border rounded-2xl overflow-hidden shadow-lg hover:shadow-xl hover:border-white/20 transition-all duration-300"
            >
              {/* Card Header overlay */}
              <div className="absolute top-0 left-0 right-0 z-10 p-4 flex items-start justify-between bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
                <div className="pointer-events-auto flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_10px_currentColor] ${
                    camera.status === 'online' ? 'bg-emerald-500 text-emerald-500' : 'bg-red-500 text-red-500'
                  }`} />
                  <span className="font-semibold text-white text-sm tracking-wide shadow-black drop-shadow-md">
                    {camera.name}
                  </span>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="pointer-events-auto p-1.5 rounded-lg bg-black/40 text-white/70 hover:bg-black/60 hover:text-white backdrop-blur-md transition-colors border border-white/5">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800 text-zinc-300">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            setSelectedCameraId(camera.id);
                          }}
                          className="text-red-400 focus:text-red-300 focus:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Camera
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-zinc-900 border-zinc-800">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-white">Delete {camera.name}?</AlertDialogTitle>
                          <AlertDialogDescription className="text-zinc-400">
                            This action cannot be undone. This will permanently remove the camera from your dashboard.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="bg-transparent border-zinc-700 text-white hover:bg-zinc-800">Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteCameraMutation.mutate(camera.id)}
                            className="bg-red-600 text-white hover:bg-red-700 border-none"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Video Player */}
              <WebRTCPlayer cameraId={camera.id} className="w-full aspect-video" />

              {/* Card Footer */}
              <div className="p-4 bg-zinc-900/50 border-t border-white/5 flex items-center justify-between text-xs text-muted-foreground backdrop-blur-sm">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3 h-3" />
                    {camera.status === 'online' ? '12 Mbps' : '0 Kbps'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Activity className="w-3 h-3" />
                    Stable
                  </span>
                </div>
                <button
                  onClick={() => setExpandedCamera(camera.id)}
                  className="hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
                  title="Expand view"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add Camera Card (Placeholder at end of list) */}
        <Link href="/add-camera">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="h-full min-h-[300px] flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-zinc-800 bg-zinc-900/20 hover:bg-zinc-900/40 hover:border-zinc-700 transition-all cursor-pointer group"
          >
            <div className="p-4 rounded-full bg-zinc-800/50 group-hover:bg-zinc-800 text-zinc-400 group-hover:text-white transition-colors">
              <Plus className="w-8 h-8" />
            </div>
            <span className="font-medium text-zinc-400 group-hover:text-white transition-colors">Connect New Camera</span>
          </motion.div>
        </Link>
      </div>

      {/* Expanded Camera Modal */}
      <Dialog open={expandedCamera !== null} onOpenChange={() => setExpandedCamera(null)}>
        <DialogContent className="max-w-7xl w-[95vw] h-[95vh] bg-zinc-900 border-zinc-800 p-0 gap-0 overflow-hidden">
          <DialogHeader className="p-4 border-b border-zinc-800 flex-shrink-0">
            <DialogTitle className="text-white flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${
                expandedCameraData?.status === 'online' ? 'bg-emerald-500' : 'bg-red-500'
              }`} />
              {expandedCameraData?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 w-full h-full p-4 pt-0 overflow-hidden">
            {expandedCamera && (
              <div className="relative w-full h-full rounded-lg overflow-hidden bg-black/40">
                <WebRTCPlayer
                  cameraId={expandedCamera}
                  className="absolute inset-0 w-full h-full object-contain"
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}