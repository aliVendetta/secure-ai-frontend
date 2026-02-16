import { pgTable, text, serial, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === CAMERAS ===
export const cameras = pgTable("cameras", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  rtspUrl: text("rtsp_url").notNull(),
  status: text("status").notNull().default("offline"), // online, offline, error
  thumbnail: text("thumbnail"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === ALERTS ===
export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  cameraId: serial("camera_id").notNull(), // Intentionally loose FK for mock
  cameraName: text("camera_name").notNull(),
  type: text("type").notNull(), // motion, person, disconnected
  imageUrl: text("image_url"),
  timestamp: timestamp("timestamp").defaultNow(),
  isRead: boolean("is_read").default(false),
});

// === SCHEMAS ===
export const insertCameraSchema = createInsertSchema(cameras).omit({ 
  id: true, 
  createdAt: true, 
  status: true,
  thumbnail: true 
});

export const insertAlertSchema = createInsertSchema(alerts).omit({ 
  id: true, 
  timestamp: true 
});

// === TYPES ===
export type Camera = typeof cameras.$inferSelect;
export type InsertCamera = z.infer<typeof insertCameraSchema>;
export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;

// === API CONTRACT TYPES ===
export type LoginRequest = { apiKey: string };
export type LoginResponse = { success: boolean; message: string };

export type WebRTCResponse = {
  iceServers: Array<{ urls: string }>;
  sdp?: string;
  type?: "offer" | "answer";
};

// For WebSocket signaling
export type SignalingMessage = {
  type: "offer" | "answer" | "candidate";
  sdp?: string;
  candidate?: string;
  sdpMid?: string;
  sdpMLineIndex?: number;
};
