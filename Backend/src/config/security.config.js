import dotenv from 'dotenv';
dotenv.config();

// Build the allowed origins list from env vars.
// In development, fall back to localhost addresses so both frontends work out of the box.
const allowedOrigins = [
  process.env.ADMIN_ORIGIN,
  process.env.ERP_ORIGIN,
  // Development fallbacks
  ...(process.env.NODE_ENV !== 'production' ? [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://localhost:3000',
  ] : []),
].filter(Boolean);

export default {
  cors: {
    origin: (origin, callback) => {
      // In development: allow all origins for ease of use
      if (process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      // In production: strict allowlist
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error(`CORS: origin '${origin}' not allowed`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  },
  helmet: process.env.NODE_ENV !== 'production' ? {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" }
  } : {},
  passwordHashRounds: 12,
};

