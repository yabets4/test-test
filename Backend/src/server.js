import app from './app.js';
import { appConfig } from './config/index.js';
import logger from './config/logger.config.js';

const port = process.env.PORT || 5001;

// ========== 6.2 — Environment Variable Validation ==========
const required = ['JWT_SECRET', 'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error('❌ CRITICAL: Missing required environment variables:', missing.join(', '));
  console.error('Check your .env file or deployment configuration.');
  process.exit(1);
}

app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`);
});
