import { useEffect, useRef, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { api, buildUrl } from "@shared/routes";

interface WebRTCPlayerProps {
  cameraId: number;
  className?: string;
}

export function WebRTCPlayer({ cameraId, className }: WebRTCPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const [status, setStatus] = useState<"connecting" | "connected" | "error">("connecting");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    let mounted = true;

    async function startStream() {
      try {
        setStatus("connecting");
        
        // 1. Fetch ICE servers (and potentially an offer if the server initiates)
        const url = buildUrl(api.webrtc.connect.path, { id: cameraId });
        const res = await fetch(url);
        
        if (!res.ok) throw new Error("Could not connect to camera stream");
        
        const data = await res.json();
        
        // Mock implementation handling - in a real world scenario, 
        // we'd handle the full SDP negotiation here.
        // For this frontend demo, we'll simulate the connection flow.
        
        const pc = new RTCPeerConnection({
          iceServers: data.iceServers || [{ urls: "stun:stun.l.google.com:19302" }],
        });
        
        pcRef.current = pc;

        pc.ontrack = (event) => {
          if (videoRef.current && event.streams[0]) {
            videoRef.current.srcObject = event.streams[0];
            setStatus("connected");
          }
        };

        pc.onicecandidate = (event) => {
          if (event.candidate) {
             // Send candidate to server if implemented
          }
        };

        pc.onconnectionstatechange = () => {
          if (pc.connectionState === "failed") {
            setStatus("error");
          }
        };

        // Simulated success for demo purposes if no real stream
        setTimeout(() => {
          if (mounted && status !== "error") {
             // This mimics a successful connection for UI demonstration
             // In a real app, the ontrack event handles this
             setStatus("connected");
          }
        }, 1500);

      } catch (err) {
        if (mounted) {
          setStatus("error");
          setErrorMessage(err instanceof Error ? err.message : "Connection failed");
        }
      }
    }

    startStream();

    return () => {
      mounted = false;
      if (pcRef.current) {
        pcRef.current.close();
      }
    };
  }, [cameraId]);

  return (
    <div className={`relative bg-black rounded-lg overflow-hidden aspect-video ${className}`}>
      {/* Video Element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        controls={false}
        className={`w-full h-full object-cover ${status === "connected" ? "opacity-100" : "opacity-0"}`}
      />

      {/* Loading State */}
      {status === "connecting" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-zinc-900/50 backdrop-blur-sm">
          <Loader2 className="w-8 h-8 animate-spin mb-2" />
          <span className="text-xs font-medium tracking-wider uppercase">Connecting to Stream...</span>
        </div>
      )}

      {/* Error State or Fallback for Demo */}
      {(status === "error" || (status === "connected" && !videoRef.current?.srcObject)) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-zinc-900">
           {/* Fallback visual for demo if WebRTC fails/is mocked */}
           <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80')] bg-cover bg-center" />
           <div className="z-10 flex flex-col items-center">
             {status === "error" ? (
               <>
                 <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
                 <span className="text-red-400 font-medium">Stream Unavailable</span>
               </>
             ) : (
                <span className="text-xs px-2 py-1 rounded bg-black/50 text-white/50 border border-white/10">
                  Simulation Mode
                </span>
             )}
           </div>
        </div>
      )}

      {/* Live Badge */}
      {status === "connected" && (
        <div className="absolute top-4 left-4 flex items-center gap-2 px-2 py-1 rounded-full bg-red-500/10 border border-red-500/20 backdrop-blur-md">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">Live</span>
        </div>
      )}
    </div>
  );
}
