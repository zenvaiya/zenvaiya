import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

// Function to create a new connection pool.
export const createPool = () => {
  return new Pool({
    host: process.env.SQL_HOST,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    max: 5,
    idleTimeoutMillis: 5000, // Evict idle connections quickly to avoid stale/terminated sockets during container freeze/thaw cycles
    connectionTimeoutMillis: 10000,
  });
};

// Create a pool instance.
const pool = createPool();

// Prevent unhandled pool-level errors from crashing the application
pool.on('error', (err) => {
  console.error('Unexpected error on idle SQL pool client:', err);
});

// Initialize Drizzle with the pool and schema.
export const db = drizzle(pool, { schema });
export { schema };

/**
 * Executes a database operation and retries up to `retries` times if a transient 
 * database connection/socket termination error is encountered.
 */
export async function runWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 500): Promise<T> {
  let lastError: any;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const errorMsg = String(error?.message || error || "");
      const errorCause = String(error?.cause?.message || error?.cause || "");
      const isConnectionError = 
        errorMsg.includes("Connection terminated unexpectedly") ||
        errorMsg.includes("connection") ||
        errorMsg.includes("terminated") ||
        errorMsg.includes("socket") ||
        errorMsg.includes("ECONNRESET") ||
        errorCause.includes("Connection terminated unexpectedly") ||
        errorCause.includes("connection") ||
        errorCause.includes("terminated") ||
        errorCause.includes("socket") ||
        errorCause.includes("ECONNRESET") ||
        error.code === "ECONNRESET" ||
        error.code === "57P01"; // admin_shutdown

      if (isConnectionError && attempt < retries) {
        console.log(`[Database Connection] Refreshing active socket (re-verification request ${attempt}/${retries}) in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

