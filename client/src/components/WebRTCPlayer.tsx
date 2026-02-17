import { useEffect, useRef, useState, useCallback } from "react";
import { Loader2, AlertCircle } from "lucide-react";

interface WebRTCPlayerProps {
  cameraId: number;
  className?: string;
}

interface Detection {
  label: string;
  confidence: number;
  bbox: [number, number, number, number];
}

export function WebRTCPlayer({ cameraId, className }: WebRTCPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const animationRef = useRef<number>();
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const mountedRef = useRef(true);
  const connectionAttemptsRef = useRef(0);

  const [status, setStatus] = useState<"connecting" | "connected" | "error">("connecting");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [stats, setStats] = useState<{ fps: number; detections: number }>({ fps: 0, detections: 0 });

  // Store the latest detections
  const detectionsRef = useRef<Detection[]>([]);

  // Draw canvas with detections
  const drawCanvas = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx || !video || video.readyState < 2) {
      animationRef.current = requestAnimationFrame(drawCanvas);
      return;
    }

    // Set canvas size to match video
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    // Draw the video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Draw detection boxes
    detectionsRef.current.forEach(det => {
      const [x1, y1, x2, y2] = det.bbox;

      // Choose color based on label
      let color = '#00ff00';
      if (det.label === 'person') color = '#ff0000';
      else if (det.label === 'car') color = '#ffff00';
      else if (det.label === 'dog' || det.label === 'cat') color = '#ff9900';

      // Draw rectangle
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

      // Draw label background
      ctx.fillStyle = color;
      ctx.font = 'bold 16px Arial';
      const label = `${det.label} ${Math.round(det.confidence * 100)}%`;
      const textWidth = ctx.measureText(label).width;

      ctx.fillRect(x1, y1 - 25, textWidth + 10, 25);

      // Draw label text
      ctx.fillStyle = '#000000';
      ctx.fillText(label, x1 + 5, y1 - 7);
    });

    animationRef.current = requestAnimationFrame(drawCanvas);
  }, []);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = undefined;
    }

    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = undefined;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // Setup WebRTC connection
  const setupWebRTC = useCallback(async () => {
    if (!mountedRef.current) return;

    try {
      // Create RTCPeerConnection
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      });

      pcRef.current = pc;

      // Handle incoming track
      pc.ontrack = (event) => {
        console.log('Track received:', event.track.kind);
        if (event.track.kind === 'video' && videoRef.current) {
          videoRef.current.srcObject = event.streams[0];

          // Start playing
          videoRef.current.play().catch(e => console.error('Error playing video:', e));

          // Start drawing
          if (!animationRef.current) {
            animationRef.current = requestAnimationFrame(drawCanvas);
          }
        }
      };

      // Handle connection state changes
      pc.onconnectionstatechange = () => {
        console.log('Connection state:', pc.connectionState);
        if (!mountedRef.current) return;

        if (pc.connectionState === 'connected') {
          setStatus('connected');
          connectionAttemptsRef.current = 0;
        } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          if (mountedRef.current) {
            setStatus('error');
            setErrorMessage('Connection lost');
          }
        }
      };

      pc.oniceconnectionstatechange = () => {
        console.log('ICE connection state:', pc.iceConnectionState);
      };

      // Create data channel for detections
      const dataChannel = pc.createDataChannel('detections');

      dataChannel.onopen = () => {
        console.log('Data channel open');
      };

      dataChannel.onmessage = (event) => {
        try {
          const detections = JSON.parse(event.data);
          detectionsRef.current = detections;

          // Update detection count
          setStats(prev => ({
            ...prev,
            detections: detections.length
          }));
        } catch (err) {
          console.error('Error parsing detections:', err);
        }
      };

      dataChannel.onclose = () => {
        console.log('Data channel closed');
      };

      // Add video transceiver
      pc.addTransceiver('video', { direction: 'recvonly' });

      // Create and send offer
      const offer = await pc.createOffer({
        offerToReceiveVideo: true,
        offerToReceiveAudio: false
      });

      await pc.setLocalDescription(offer);

      // Send offer to server
      const response = await fetch(`/api/webrtc/${cameraId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sdp: pc.localDescription.sdp,
          type: pc.localDescription.type
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const answer = await response.json();

      // Set remote description
      await pc.setRemoteDescription(answer);

      // Calculate FPS
      let frameCount = 0;
      let lastFpsUpdate = Date.now();

      const fpsInterval = setInterval(() => {
        if (videoRef.current) {
          frameCount++;
          const now = Date.now();
          if (now - lastFpsUpdate >= 1000) {
            setStats(prev => ({ ...prev, fps: frameCount }));
            frameCount = 0;
            lastFpsUpdate = now;
          }
        }
      }, 100);

      return () => clearInterval(fpsInterval);

    } catch (err) {
      console.error('WebRTC setup error:', err);
      throw err;
    }
  }, [cameraId, drawCanvas]);

  // Connection management
  useEffect(() => {
    mountedRef.current = true;
    connectionAttemptsRef.current = 0;

    const connect = async () => {
      if (!mountedRef.current) return;

      // Limit connection attempts
      if (connectionAttemptsRef.current >= 3) {
        setStatus('error');
        setErrorMessage('Maximum connection attempts reached');
        return;
      }

      connectionAttemptsRef.current += 1;
      setStatus('connecting');

      try {
        await setupWebRTC();
      } catch (err) {
        console.error('Connection failed:', err);

        if (!mountedRef.current) return;

        if (connectionAttemptsRef.current < 3) {
          // Try to reconnect after delay
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, 3000);
        } else {
          setStatus('error');
          setErrorMessage(err instanceof Error ? err.message : 'Connection failed');
        }
      }
    };

    connect();

    // Cleanup
    return () => {
      mountedRef.current = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      cleanup();
    };
  }, [cameraId, setupWebRTC, cleanup]);

  if (!cameraId) return null;

  return (
    <div className={`relative bg-black rounded-lg overflow-hidden aspect-video ${className}`}>
      {/* Hidden video element for WebRTC stream */}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
      />

      {/* Canvas for video with detections */}
      <canvas
        ref={canvasRef}
        className="w-full h-full object-contain"
      />

      {/* Loading State */}
      {status === "connecting" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-zinc-900/50 backdrop-blur-sm">
          <Loader2 className="w-8 h-8 animate-spin mb-2" />
          <span className="text-xs font-medium tracking-wider uppercase">
            {connectionAttemptsRef.current > 0 ? `Connecting (${connectionAttemptsRef.current}/3)...` : "Connecting to Stream..."}
          </span>
        </div>
      )}

      {/* Error State */}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-zinc-900">
          <div className="z-10 flex flex-col items-center">
            <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
            <span className="text-red-400 font-medium">Stream Unavailable</span>
            {errorMessage && (
              <span className="text-xs text-gray-500 mt-1">{errorMessage}</span>
            )}
            <button
              onClick={() => {
                connectionAttemptsRef.current = 0;
                setStatus("connecting");
                cleanup();
                setTimeout(() => {
                  window.location.reload();
                }, 100);
              }}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
            >
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* Stats Overlay - Only show when connected */}
      {status === "connected" && (
        <>
          {/* Live Badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2 px-2 py-1 rounded-full bg-red-500/10 border border-red-500/20 backdrop-blur-md">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">Live</span>
          </div>

          {/* FPS Counter */}
          <div className="absolute top-4 right-4 px-2 py-1 rounded-lg bg-black/50 backdrop-blur-md text-xs text-white/80">
            {stats.fps} fps
          </div>

          {/* Detection Counter */}
          <div className="absolute bottom-4 left-4 px-2 py-1 rounded-lg bg-black/50 backdrop-blur-md text-xs text-white/80">
            Detections: {stats.detections}
          </div>

          {/* Legend */}
          <div className="absolute bottom-4 right-4 px-3 py-2 rounded-lg bg-black/50 backdrop-blur-md text-xs space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-sm" />
              <span className="text-white/80">Person</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-sm" />
              <span className="text-white/80">Other</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}