import { z } from "zod";

// === CAMERA TYPES ===
export interface Camera {
  id: number;
  name: string;
  rtspUrl: string;
  status: "online" | "offline" | "connecting" | string;
  thumbnail?: string | null;
  createdAt?: string;
}

export interface InsertCamera {
  name: string;
  rtspUrl: string;
}

// === ALERT TYPES ===
export interface Alert {
  id: number;
  cameraId: number;
  cameraName: string;
  type: string; // motion, person, disconnected
  imageUrl?: string | null;
  timestamp: string;
  isRead: boolean;
}

export interface InsertAlert {
  cameraId: number;
  cameraName: string;
  type: string;
  imageUrl?: string | null;
}

// === ZOD SCHEMAS FOR VALIDATION ===
export const insertCameraSchema = z.object({
  name: z.string().min(1, "Camera name is required"),
  rtspUrl: z.string().url("Must be a valid URL").min(1, "RTSP URL is required"),
});

export const insertAlertSchema = z.object({
  cameraId: z.number(),
  cameraName: z.string().min(1, "Camera name is required"),
  type: z.string().min(1, "Alert type is required"),
  imageUrl: z.string().url().optional().nullable(),
});

// === API CONTRACT TYPES ===
export interface LoginRequest {
  apiKey: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user?: {
    id: number;
    username: string;
  };
}

export interface WebRTCResponse {
  iceServers: Array<{ urls: string | string[] }>;
  sdp?: string;
  type?: "offer" | "answer";
  sessionId?: string;
}

// For WebSocket signaling
export interface SignalingMessage {
  type: "offer" | "answer" | "candidate" | "error" | "ready";
  sdp?: string;
  candidate?: RTCIceCandidateInit | string;
  sdpMid?: string;
  sdpMLineIndex?: number;
  error?: string;
  cameraId?: number;
}

// === EXPORT TYPES FOR EASY ACCESS ===
export type CameraStatus = "online" | "offline" | "connecting";
export type AlertType = "motion" | "person" | "disconnected" | "other";