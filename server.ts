import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { z } from 'zod';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import { evaluateEligibility } from './src/utils/finance.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Initialize Firebase Admin only for cryptographic ID token verification (zero IAM needed)
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const eligibilitySchema = z.object({
  fullName: z.string().min(1).max(120),
  dob: z.string().max(20).optional(),
  employmentType: z.string().min(1).max(40),
  monthlyIncome: z.number().min(0).max(100000000),
  existingEmis: z.number().min(0).max(100000000),
  city: z.string().max(80).optional(),
  loanType: z.string().min(1).max(80),
  requestedAmount: z.number().min(1000).max(1000000000),
  preferredTenureMonths: z.number().min(3).max(420),
  maxFoirPct: z.number().min(10).max(85).optional(),
  minMonthlyIncome: z.number().min(0).optional(),
});

const assistantSchema = z.object({
  message: z.string().min(1).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(2000),
      }),
    )
    .max(10)
    .optional(),
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: '1BANK' });
  });

  // Server-side Firebase ID token verification (used for admin verification & session checks)
  app.post('/api/auth/verify', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing Authorization header' });
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ error: 'Empty token' });
      return;
    }

    try {
      const decoded = await adminAuth.verifyIdToken(token);
      const email = decoded.email ?? '';
      const emailVerified = decoded.email_verified === true;
      const isBootstrappedAdmin =
        emailVerified && email.toLowerCase() === 'csamrutha04@gmail.com';
      res.json({
        uid: decoded.uid,
        email,
        emailVerified,
        isBootstrappedAdmin,
      });
    } catch (error) {
      console.error('Token verification failed:', error);
      res.status(401).json({ error: 'Invalid or expired authentication token' });
    }
  });

  // Server-side Eligibility Engine
  app.post('/api/eligibility/calculate', (req, res) => {
    const parsed = eligibilitySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please check your eligibility inputs.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = evaluateEligibility(parsed.data);
    res.json({
      ...result,
      disclaimer:
        'This is a preliminary illustrative estimate based on declared inputs and standard FOIR rules. Final approval and terms depend on lender underwriting and verified KYC.',
    });
  });

  // Server-side Gemini Financial Education Assistant
  app.post('/api/ai/assistant', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'The AI financial assistant is not configured right now.',
      });
      return;
    }

    const parsed = assistantSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid message payload.' });
      return;
    }

    const { message, history = [] } = parsed.data;
    const contextTranscript = history
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
      .join('\n');

    const promptInput = contextTranscript
      ? `${contextTranscript}\nUser: ${message}`
      : message;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: promptInput,
        system_instruction:
          'You are the 1BANK Financial Education Assistant for an Indian digital lending marketplace. ' +
          'Answer general financial education questions clearly in concise, plain language (under 160 words when possible). ' +
          'Explain concepts like reducing-balance EMI, FOIR (Fixed Obligation to Income Ratio), LTV, processing fees, APR, prepayment charges, and credit score factors. ' +
          'Use INR (₹) examples when illustrating numbers. ' +
          'STRICT SAFETY RULES: Never guarantee loan approval, never promise specific live lender sanctions, never ask for real Aadhaar, PAN, OTPs, or bank credentials, and always clarify that rates/estimates on 1BANK are illustrative until verified by a lending partner.',
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'No response returned by assistant.' });
        return;
      }

      res.json({ reply });
    } catch (error) {
      console.error('Gemini assistant error:', error);
      res.status(502).json({
        error: 'Unable to reach the financial assistant right now. Please try again shortly.',
      });
      return;
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`1BANK server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start 1BANK server:', err);
  process.exit(1);
});
