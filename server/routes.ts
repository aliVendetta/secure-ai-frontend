import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Middleware to check API Key
  const requireApiKey = (req: any, res: any, next: any) => {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || !storage.validateApiKey(apiKey as string)) {
      return res.status(401).json({ message: "Invalid or missing API Key" });
    }
    next();
  };

  // === AUTH ===
  app.post(api.auth.validate.path, (req, res) => {
    // Helper endpoint to check key validity without Side Effects
    const { apiKey } = req.body;
    if (storage.validateApiKey(apiKey)) {
      res.json({ success: true });
    } else {
      res.status(401).json({ message: "Invalid API Key" });
    }
  });

  // === CAMERAS ===
  app.get(api.cameras.list.path, requireApiKey, async (req, res) => {
    const cameras = await storage.getCameras();
    res.json(cameras);
  });

  app.post(api.cameras.create.path, requireApiKey, async (req, res) => {
    try {
      const input = api.cameras.create.input.parse(req.body);
      const camera = await storage.createCamera(input);
      res.status(201).json(camera);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.get(api.cameras.get.path, requireApiKey, async (req, res) => {
    const camera = await storage.getCamera(Number(req.params.id));
    if (!camera) return res.status(404).json({ message: "Camera not found" });
    res.json(camera);
  });

  app.delete(api.cameras.delete.path, requireApiKey, async (req, res) => {
    await storage.deleteCamera(Number(req.params.id));
    res.status(204).send();
  });

  // === ALERTS ===
  app.get(api.alerts.list.path, requireApiKey, async (req, res) => {
    const alerts = await storage.getAlerts();
    res.json(alerts);
  });

  // === WEBRTC MOCK ===
  app.get(api.webrtc.connect.path, requireApiKey, async (req, res) => {
    const camera = await storage.getCamera(Number(req.params.id));
    if (!camera) return res.status(404).json({ message: "Camera not found" });

    // Return STUN servers for the client to initiate connection
    res.json({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" }
      ]
    });
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingCameras = await storage.getCameras();
  if (existingCameras.length === 0) {
    const cam1 = await storage.createCamera({
      name: "Front Door",
      rtspUrl: "rtsp://example.com/stream1"
    });
    const cam2 = await storage.createCamera({
      name: "Backyard",
      rtspUrl: "rtsp://example.com/stream2"
    });
    const cam3 = await storage.createCamera({
      name: "Garage",
      rtspUrl: "rtsp://example.com/stream3"
    });

    await storage.createAlert({
      cameraId: cam1.id,
      cameraName: cam1.name,
      type: "Motion Detected",
      imageUrl: "https://images.unsplash.com/photo-1495539406979-bf61750d38ad",
    });
    await storage.createAlert({
      cameraId: cam2.id,
      cameraName: cam2.name,
      type: "Person Detected",
      imageUrl: "https://images.unsplash.com/photo-1557597774-9d273605dfa9",
    });
    await storage.createAlert({
      cameraId: cam3.id,
      cameraName: cam3.name,
      type: "Connection Lost",
      imageUrl: null,
    });
  }
}
