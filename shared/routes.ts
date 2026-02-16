import { z } from 'zod';
import { insertCameraSchema, insertAlertSchema, cameras, alerts } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    validate: {
      method: 'POST' as const,
      path: '/api/validate-key' as const, // Helper for frontend to check key
      input: z.object({ apiKey: z.string() }),
      responses: {
        200: z.object({ success: z.boolean() }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  cameras: {
    list: {
      method: 'GET' as const,
      path: '/api/cameras' as const,
      responses: {
        200: z.array(z.custom<typeof cameras.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/add-camera' as const, // Matching user spec
      input: insertCameraSchema,
      responses: {
        201: z.custom<typeof cameras.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/cameras/:id' as const,
      responses: {
        200: z.custom<typeof cameras.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/cameras/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  alerts: {
    list: {
      method: 'GET' as const,
      path: '/api/alerts' as const,
      responses: {
        200: z.array(z.custom<typeof alerts.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
  },
  webrtc: {
    connect: {
      method: 'GET' as const,
      path: '/api/webrtc/:id' as const,
      responses: {
        200: z.object({
          iceServers: z.array(z.object({ urls: z.string() })),
        }),
        404: errorSchemas.notFound,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
