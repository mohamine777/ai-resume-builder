/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
});

/**
 * Initialize database tables if they don't exist.
 * Creates users and resumes tables with proper constraints.
 */
export async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255),
        avatar_url TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS resumes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL DEFAULT 'Untitled Resume',
        content JSONB NOT NULL DEFAULT '{}'::jsonb,
        template VARCHAR(50) NOT NULL DEFAULT 'modern',
        ats_score INTEGER NOT NULL DEFAULT 0,
        ai_analysis JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Index for fast user resume lookups
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes(user_id);
    `);

    console.log("✅ Database tables initialized successfully.");
  } catch (err) {
    console.error("❌ Database initialization error:", err);
    throw err;
  } finally {
    client.release();
  }
}

export default pool;
