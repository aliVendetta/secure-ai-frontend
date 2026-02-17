import { useState } from "react";
import { Layout } from "@/components/ui/Layout";
import { useAlerts } from "@/hooks/use-alerts";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { AlertTriangle, Clock, Camera, X, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Define the type based on your API response
interface Alert {
  id: number;
  created_at: string;
  camera_name: string;
  image_url: string;
}

export default function Alerts() {
  const { data: alerts, isLoading } = useAlerts();
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  return (
    <Layout>
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Security Alerts</h1>
        <p className="text-muted-foreground">Recent activity detected across your network.</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {alerts?.length === 0 ? (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-muted-foreground bg-zinc-900/20 border border-zinc-800 border-dashed rounded-3xl">
                <div className="p-4 bg-zinc-800 rounded-full mb-4">
                  <AlertTriangle className="w-8 h-8 text-zinc-500" />
                </div>
                <p className="font-medium">No alerts detected</p>
                <p className="text-sm">Your system is secure.</p>
              </div>
            ) : (
              alerts?.map((alert: Alert, index: number) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group bg-card border border-border hover:border-white/20 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 cursor-pointer"
                  onClick={() => setSelectedAlert(alert)}
                >
                  {/* Alert Image / Thumbnail */}
                  <div className="relative aspect-video bg-black/50 overflow-hidden">
                    <img 
                      src={alert.image_url || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80"} 
                      alt="Alert snapshot"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
                    
                    {/* Expand button overlay */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 flex items-center justify-center">
                      <div className="p-3 rounded-full bg-black/60 backdrop-blur-sm border border-white/20">
                        <Maximize2 className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    
                    {/* Default alert type badge */}
                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border bg-blue-500/20 text-blue-400 border-blue-500/30">
                        Motion
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3 text-sm text-zinc-400">
                      <Camera className="w-4 h-4" />
                      <span className="font-medium text-zinc-200">{alert.camera_name}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      {alert.created_at && format(new Date(alert.created_at), "MMM d, yyyy • h:mm a")}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Expanded Image Modal */}
          <Dialog open={selectedAlert !== null} onOpenChange={() => setSelectedAlert(null)}>
            <DialogContent className="max-w-5xl w-[95vw] h-[90vh] bg-zinc-900 border-zinc-800 p-0 gap-0 overflow-hidden">
              <DialogHeader className="p-4 border-b border-zinc-800 flex-shrink-0">
                <DialogTitle className="text-white flex items-center gap-2">
                  <Camera className="w-4 h-4 text-zinc-400" />
                  <span>{selectedAlert?.camera_name}</span>
                  <span className="text-sm font-normal text-zinc-500 ml-2">
                    {selectedAlert?.created_at && format(new Date(selectedAlert.created_at), "MMM d, yyyy • h:mm a")}
                  </span>
                </DialogTitle>
              </DialogHeader>
              <div className="flex-1 w-full h-full p-4 pt-0 overflow-hidden bg-black/90">
                {selectedAlert && (
                  <div className="relative w-full h-full rounded-lg overflow-hidden flex items-center justify-center">
                    <img 
                      src={selectedAlert.image_url}
                      alt={`Alert from ${selectedAlert.camera_name}`}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </Layout>
  );
}