import dotenv from 'dotenv';
dotenv.config();

import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,           // max connections in pool
  idleTimeoutMillis: 30000,  // close idle connections after 30s
});
pool.on('error', (err) => {
  console.error("PG POOL ERROR:", err);
});


export default pool;   // ✅ actual Pool instance
