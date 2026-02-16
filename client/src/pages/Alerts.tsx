import { Layout } from "@/components/ui/Layout";
import { useAlerts } from "@/hooks/use-alerts";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { AlertTriangle, Clock, Camera } from "lucide-react";

export default function Alerts() {
  const { data: alerts, isLoading } = useAlerts();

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
            alerts?.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-card border border-border hover:border-white/20 rounded-2xl overflow-hidden shadow-lg transition-all duration-300"
              >
                {/* Alert Image / Thumbnail */}
                <div className="relative aspect-video bg-black/50 overflow-hidden">
                   {/* Fallback image if no alert image url provided */}
                   <img 
                     src={alert.imageUrl || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80"} 
                     /* stock security footage placeholder */
                     alt="Alert snapshot"
                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
                   
                   <div className="absolute top-3 right-3">
                     <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                       alert.type === 'motion' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' :
                       alert.type === 'person' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                       'bg-blue-500/20 text-blue-400 border-blue-500/30'
                     }`}>
                       {alert.type}
                     </span>
                   </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3 text-sm text-zinc-400">
                    <Camera className="w-4 h-4" />
                    <span className="font-medium text-zinc-200">{alert.cameraName}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    {alert.timestamp && format(new Date(alert.timestamp), "MMM d, yyyy • h:mm a")}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </Layout>
  );
}
