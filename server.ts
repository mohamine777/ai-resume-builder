/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool, { initDB } from "./db.js";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "dev-fallback-secret-change-me";
const JWT_EXPIRES_IN = "7d";

// Extend Express Request to include authenticated user
interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

// In-memory rate limiting map: ip -> array of timestamps
const rateLimitMap = new Map<string, number[]>();

/**
 * JWT Authentication Middleware
 * Verifies the Bearer token and attaches user info to request.
 */
function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.token;

  if (!token) {
    res.status(401).json({ error: "Authentication required. Please log in." });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string };
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token. Please log in again." });
    return;
  }
}

/**
 * Optional auth middleware — attaches user if token present, but doesn't block.
 */
function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.token;

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string };
      req.user = decoded;
    } catch {
      // Token invalid, proceed without user
    }
  }
  next();
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(cookieParser());
  app.use(express.json({ limit: "5mb" }));

  // Initialize database if DATABASE_URL is configured
  const dbConfigured = !!process.env.DATABASE_URL;
  if (dbConfigured) {
    try {
      await initDB();
      console.log("📦 PostgreSQL connected and initialized.");
    } catch (err) {
      console.error("⚠️  Database connection failed. Auth features will be unavailable:", err);
    }
  } else {
    console.log("ℹ️  DATABASE_URL not set. Running in local-only mode (no auth persistence).");
  }

  // ─────────────────────────────────────────────
  // API Health Route
  // ─────────────────────────────────────────────
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      env: {
        database: dbConfigured,
        auth: true,
        gemini: !!process.env.GEMINI_API_KEY
      }
    });
  });

  // ─────────────────────────────────────────────
  // AUTH ROUTES
  // ─────────────────────────────────────────────

  /**
   * POST /api/auth/register
   * Create a new user account and return a JWT token.
   */
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    const { email, password, fullName } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters." });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }

    try {
      // Check if user already exists
      const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email.toLowerCase()]);
      if (existing.rows.length > 0) {
        res.status(409).json({ error: "An account with this email already exists." });
        return;
      }

      // Hash password
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(password, salt);

      // Generate avatar URL
      const avatarSeed = (fullName || email).replace(/\s+/g, "");
      const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${avatarSeed}`;

      // Insert user
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, full_name, avatar_url)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, full_name, avatar_url, created_at`,
        [email.toLowerCase(), passwordHash, fullName || null, avatarUrl]
      );

      const user = result.rows[0];

      // Generate JWT
      const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: false, // secure: false for local development / localhost
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
      });

      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          avatar_url: user.avatar_url,
          created_at: user.created_at,
        },
      });
    } catch (err: any) {
      console.error("Registration error:", err);
      res.status(500).json({ error: "Registration failed. Please try again." });
    }
  });

  /**
   * POST /api/auth/login
   * Authenticate with email/password and return a JWT token.
   */
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }

    try {
      const result = await pool.query(
        "SELECT id, email, password_hash, full_name, avatar_url, created_at FROM users WHERE email = $1",
        [email.toLowerCase()]
      );

      if (result.rows.length === 0) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }

      const user = result.rows[0];

      // Verify password
      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }

      // Generate JWT
      const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: false, // secure: false for local development / localhost
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
      });

      res.json({
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          avatar_url: user.avatar_url,
          created_at: user.created_at,
        },
      });
    } catch (err: any) {
      console.error("Login error:", err);
      res.status(500).json({ error: "Login failed. Please try again." });
    }
  });

  /**
   * GET /api/auth/me
   * Get the currently authenticated user's profile.
   */
  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const result = await pool.query(
        "SELECT id, email, full_name, avatar_url, created_at FROM users WHERE id = $1",
        [req.user!.id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: "User not found." });
        return;
      }

      res.json({ user: result.rows[0] });
    } catch (err: any) {
      console.error("Profile fetch error:", err);
      res.status(500).json({ error: "Failed to fetch profile." });
    }
  });

  /**
   * POST /api/auth/logout
   * Clear the JWT token cookie.
   */
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    });
    res.json({ success: true, message: "Successfully logged out" });
  });

  // ─────────────────────────────────────────────
  // RESUME CRUD ROUTES (protected)
  // ─────────────────────────────────────────────

  /**
   * GET /api/resumes
   * List all resumes for the authenticated user.
   */
  app.get("/api/resumes", authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const result = await pool.query(
        `SELECT id, user_id, title, content, template, ats_score, ai_analysis, created_at, updated_at
         FROM resumes WHERE user_id = $1 ORDER BY updated_at DESC`,
        [req.user!.id]
      );
      res.json({ resumes: result.rows });
    } catch (err: any) {
      console.error("Fetch resumes error:", err);
      res.status(500).json({ error: "Failed to fetch resumes." });
    }
  });

  /**
   * POST /api/resumes
   * Create a new resume for the authenticated user.
   */
  app.post("/api/resumes", authenticateToken, async (req: AuthRequest, res: Response) => {
    const { title, content, template, ats_score, ai_analysis } = req.body;

    try {
      const result = await pool.query(
        `INSERT INTO resumes (user_id, title, content, template, ats_score, ai_analysis)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          req.user!.id,
          title || "Untitled Resume",
          JSON.stringify(content || {}),
          template || "modern",
          ats_score || 0,
          ai_analysis ? JSON.stringify(ai_analysis) : null,
        ]
      );
      res.status(201).json({ resume: result.rows[0] });
    } catch (err: any) {
      console.error("Create resume error:", err);
      res.status(500).json({ error: "Failed to create resume." });
    }
  });

  /**
   * PUT /api/resumes/:id
   * Update a resume owned by the authenticated user.
   */
  app.put("/api/resumes/:id", authenticateToken, async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { title, content, template, ats_score, ai_analysis } = req.body;

    try {
      // Verify ownership
      const check = await pool.query(
        "SELECT id FROM resumes WHERE id = $1 AND user_id = $2",
        [id, req.user!.id]
      );
      if (check.rows.length === 0) {
        res.status(404).json({ error: "Resume not found." });
        return;
      }

      const result = await pool.query(
        `UPDATE resumes SET
           title = COALESCE($1, title),
           content = COALESCE($2, content),
           template = COALESCE($3, template),
           ats_score = COALESCE($4, ats_score),
           ai_analysis = COALESCE($5, ai_analysis),
           updated_at = NOW()
         WHERE id = $6 AND user_id = $7
         RETURNING *`,
        [
          title || null,
          content ? JSON.stringify(content) : null,
          template || null,
          ats_score !== undefined ? ats_score : null,
          ai_analysis ? JSON.stringify(ai_analysis) : null,
          id,
          req.user!.id,
        ]
      );

      res.json({ resume: result.rows[0] });
    } catch (err: any) {
      console.error("Update resume error:", err);
      res.status(500).json({ error: "Failed to update resume." });
    }
  });

  /**
   * DELETE /api/resumes/:id
   * Delete a resume owned by the authenticated user.
   */
  app.delete("/api/resumes/:id", authenticateToken, async (req: AuthRequest, res: Response) => {
    const { id } = req.params;

    try {
      const result = await pool.query(
        "DELETE FROM resumes WHERE id = $1 AND user_id = $2 RETURNING id",
        [id, req.user!.id]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: "Resume not found." });
        return;
      }

      res.json({ success: true, deletedId: id });
    } catch (err: any) {
      console.error("Delete resume error:", err);
      res.status(500).json({ error: "Failed to delete resume." });
    }
  });

  // ─────────────────────────────────────────────
  // AI GENERATION ROUTES (with optional auth)
  // ─────────────────────────────────────────────

  // AI Generation Route (secure, rate-limited)
  app.post("/api/generate", optionalAuth, async (req: AuthRequest, res: Response) => {
    const { content, targetTitle } = req.body;
    const ip = req.user?.id || req.ip || "anonymous";

    // Rate Limiting: 5 requests per user/IP per minute
    const now = Date.now();
    const windowStart = now - 60000;
    const timestamps = rateLimitMap.get(ip) || [];
    const validTimestamps = timestamps.filter(t => t > windowStart);
    
    if (validTimestamps.length >= 5) {
      res.status(429).json({ error: "Too many requests. Please wait a minute before retrying." });
      return;
    }

    validTimestamps.push(now);
    rateLimitMap.set(ip, validTimestamps);

    // Verify key
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      res.status(500).json({ error: "GEMINI_API_KEY env variable is not configured on the server." });
      return;
    }

    if (!content) {
      res.status(400).json({ error: "Resume content is required." });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `
You are an expert ATS (Applicant Tracking System) optimizer and professional recruiter.
Analyze the following resume content for the target title: "${targetTitle || 'Professional Role'}".

Resume content to analyze:
${JSON.stringify(content, null, 2)}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              atsScore: {
                type: Type.INTEGER,
                description: "An integer between 0 and 100 representing how well the content matches standard professional ATS guidelines for the target role."
              },
              strengthAnalysis: {
                type: Type.STRING,
                description: "Brief overall feedback paragraph highlighting the main strengths of the resume."
              },
              missingKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Industry-relevant keywords, technical skills, or certifications that are missing but highly valued."
              },
              improvementSuggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Highly actionable bullet points or numbered tips to improve the resume format/content."
              },
              summary: {
                type: Type.STRING,
                description: "A highly optimized professional summary/intro for the resume matching the target position."
              },
              experienceBullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of optimized resume bullet points for their experience section following the STAR model (Situation, Task, Action, Result) with metrics."
              },
              projectDescriptions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Optimized action-oriented descriptions of their projects."
              },
              recommendedSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Additional technical and soft skills recommended to add to their profile."
              }
            },
            required: [
              "atsScore",
              "strengthAnalysis",
              "missingKeywords",
              "improvementSuggestions",
              "summary",
              "experienceBullets",
              "projectDescriptions",
              "recommendedSkills"
            ]
          }
        }
      });

      const responseText = response.text || "";
      let parsedData;
      try {
        parsedData = JSON.parse(responseText.trim());
      } catch (parseErr) {
        console.error("Failed to parse Gemini output:", responseText);
        res.status(500).json({ error: "Failed to parse AI response. Raw output: " + responseText });
        return;
      }

      res.json(parsedData);
    } catch (err: any) {
      console.error("AI Generation Error:", err);
      res.status(500).json({ error: err.message || "An error occurred during AI resume generation." });
    }
  });

  // Real-time AI Suggestions Route (secure and rate-limited)
  app.post("/api/suggestions", optionalAuth, async (req: AuthRequest, res: Response) => {
    const { type, text, title, meta } = req.body;
    const ip = req.user?.id || req.ip || "anonymous";

    // Reuse rate limit check
    const now = Date.now();
    const windowStart = now - 60000;
    const timestamps = rateLimitMap.get(ip) || [];
    const validTimestamps = timestamps.filter(t => t > windowStart);
    
    if (validTimestamps.length >= 8) { // Generous limit for real-time iterative suggestions
      res.status(429).json({ error: "Too many requests. Please wait a minute before requesting suggestions." });
      return;
    }

    validTimestamps.push(now);
    rateLimitMap.set(ip, validTimestamps);

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      res.status(500).json({ error: "GEMINI_API_KEY env variable is not configured." });
      return;
    }

    if (!type || !text) {
      res.status(400).json({ error: "Both type and text fields are required." });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      let prompt = "";
      if (type === "summary") {
        prompt = `
You are an expert executive resume writer and recruiter.
Suggest 3 improved, highly captivating professional summaries based on the user's current summary block:
"${text}"

Target title context: "${title || 'Professional Role'}"

Create three distinct alternatives:
1. Executive & Action-focused (highlights vision, leadership, and core competency).
2. Data & Metric-focused (emphasizes tangible business results, scale, and performance).
3. Technical & Stack-focused (optimized with high-impact industry keywords and tools).

Provide suggestions following the required JSON schema structure.
`;
      } else {
        prompt = `
You are an expert executive resume writer who crafts resumes for top performers.
Analyze the following description or list of responsibilities for a professional experience:
"${text}"

Position: "${meta?.position || 'Professional Role'}"
Company: "${meta?.companyName || 'Company'}"
Target position: "${title || 'Professional Role'}"

Formulate 3 distinct and highly optimized accomplishment statements or refined bullet points following the STAR/XYZ format (e.g. "Accomplished [X] as measured by [Y], by doing [Z]").
Use highly technical, active verbs (e.g., "Architected", "Spearheaded", "Engineered", "Pioneered"). Include suggestions for realistic, customizable metrics (e.g., "[X]% optimization", "[Y] hours saved") to prompt the user to customize them with cold hard values.

Provide suggestions following the required JSON schema.
`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: {
                      type: Type.STRING,
                      description: "The refined text for the professional summary or work experience bullet point."
                    },
                    explanation: {
                      type: Type.STRING,
                      description: "A short, one-sentence description explaining why this is an improvement (e.g., 'Emphasizes scalability and cloud technologies', 'Quantifies lead generation impact', 'Short, high-tempo modernist narrative')."
                    }
                  },
                  required: ["text", "explanation"]
                }
              }
            },
            required: ["suggestions"]
          }
        }
      });

      const responseText = response.text || "";
      let parsedData;
      try {
        parsedData = JSON.parse(responseText.trim());
      } catch (parseErr) {
        console.error("Failed to parse Suggestions output:", responseText);
        res.status(500).json({ error: "Failed to parse suggestions. Raw output: " + responseText });
        return;
      }

      res.json(parsedData);
    } catch (err: any) {
      console.error("Suggestions API Error:", err);
      res.status(500).json({ error: err.message || "An error occurred during suggestions generation." });
    }
  });

  // AI-powered Industry-specific Skills & Keyword Auto-Suggested Targets Route
  app.post("/api/suggest-keywords", optionalAuth, async (req: AuthRequest, res: Response) => {
    const { targetTitle } = req.body;
    const ip = req.user?.id || req.ip || "anonymous";

    // Rate Limiting
    const now = Date.now();
    const windowStart = now - 60000;
    const timestamps = rateLimitMap.get(ip) || [];
    const validTimestamps = timestamps.filter(t => t > windowStart);
    
    if (validTimestamps.length >= 8) {
      res.status(429).json({ error: "Too many requests. Please wait a minute before requesting suggestions." });
      return;
    }

    validTimestamps.push(now);
    rateLimitMap.set(ip, validTimestamps);

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      res.status(500).json({ error: "GEMINI_API_KEY env variable is not configured." });
      return;
    }

    if (!targetTitle) {
      res.status(400).json({ error: "Target job title is required to suggest relevant keywords." });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `
You are a senior recruitment manager and a master ATS database auditor.
Identify key industry-specific requirements, technical stacks, tools, soft skills, and crucial ATS job description keywords/phrases standardly expected for the target job title: "${targetTitle}".

Based on this job title, generate a list of highly relevant:
1. Core ATS keywords / phrases (e.g. "Restful API design", "CI/CD execution", "Strategic Roadmap planning"). Keep phrases concise (2-4 words maximum).
2. Key Technical skills and software tools standard for this role (e.g., "Docker", "Go", "Figma", "AWS").
3. Vital Soft skills & workplace capabilities (e.g., "Cross-functional Collaboration", "Agile methodologies").

Provide these suggestions organized beautifully according to the requested JSON structure.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              coreKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of 6-8 critical job description keywords/phrases most valued in ATS filters for this exact role."
              },
              technicalSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of 6-8 essential technical tools, technologies, and platforms expected."
              },
              softSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of 4-6 crucial soft skills and agile methodologies relevant to this role level."
              }
            },
            required: ["coreKeywords", "technicalSkills", "softSkills"]
          }
        }
      });

      const responseText = response.text || "";
      let parsedData;
      try {
        parsedData = JSON.parse(responseText.trim());
      } catch (parseErr) {
        console.error("Failed to parse suggest-keywords output:", responseText);
        res.status(500).json({ error: "Failed to parse generated keywords. Raw output: " + responseText });
        return;
      }

      res.json(parsedData);
    } catch (err: any) {
      console.error("Suggest Keywords API Error:", err);
      res.status(500).json({ error: err.message || "An error occurred during keywords suggestion generation." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
