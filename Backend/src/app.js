import express from 'express';
import initLoaders from './loaders/index.js';
import auditMiddleware from './middleware/audit.middleware.js';
import { authenticateJWT } from './middleware/jwt.middleware.js';

const app = express();

// 1. Basic parsing & static files
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Global Auth/Audit (runs after CORS handles preflights)
app.use((req, res, next) => {
	const authHeader = req.headers.authorization;
	if (!authHeader) return next();
	return authenticateJWT(req, res, next);
});
app.use(auditMiddleware());

// 3. Load remaining configuration & routes
await initLoaders(app);
export default app;
