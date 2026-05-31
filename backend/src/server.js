import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ENV_FILE = path.resolve(__dirname, '..', '.env');
dotenv.config({ path: ENV_FILE });

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';
const DB_FILE = process.env.DB_FILE || path.resolve(__dirname, '..', 'db.json');

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const defaultDatabase = {
  caData: {},
  scenarioNotes: '',
  tasks: [],
  demands: [],
  aiBrief: '',
  updatedAt: null,
};

const app = express();

app.use(cors({
  origin(origin, callback) {
    if (ALLOWED_ORIGINS.includes('*') || !origin || ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origem não autorizada pelo CORS.'));
  },
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

async function ensureDbFile() {
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(defaultDatabase, null, 2), 'utf8');
  }
}

async function readDb() {
  await ensureDbFile();

  const raw = await fs.readFile(DB_FILE, 'utf8');

  try {
    const parsed = JSON.parse(raw || '{}');

    return {
      ...defaultDatabase,
      ...parsed,
      caData: parsed.caData && typeof parsed.caData === 'object' ? parsed.caData : {},
      scenarioNotes: String(parsed.scenarioNotes || ''),
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      demands: Array.isArray(parsed.demands) ? parsed.demands : [],
      aiBrief: String(parsed.aiBrief || ''),
      updatedAt: parsed.updatedAt || null,
    };
  } catch (error) {
    throw new Error(`O arquivo db.json está com JSON inválido: ${error.message}`);
  }
}

async function writeDb(payload) {
  await ensureDbFile();

  const data = {
    ...defaultDatabase,
    caData: payload.caData && typeof payload.caData === 'object' ? payload.caData : {},
    scenarioNotes: String(payload.scenarioNotes || ''),
    tasks: Array.isArray(payload.tasks) ? payload.tasks : [],
    demands: Array.isArray(payload.demands) ? payload.demands : [],
    aiBrief: String(payload.aiBrief || ''),
    updatedAt: new Date().toISOString(),
  };

  const tmpFile = `${DB_FILE}.tmp`;

  await fs.writeFile(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpFile, DB_FILE);

  return data;
}

async function saveState(req, res, next) {
  try {
    const saved = await writeDb(req.body || {});

    res.json({
      ok: true,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    next(error);
  }
}

app.get('/api/health', async (_req, res) => {
  res.json({
    ok: true,
    dbFile: DB_FILE,
    aiEnabled: Boolean(GROQ_API_KEY),
    groqModel: GROQ_MODEL,
    now: new Date().toISOString(),
  });
});

app.get('/api/state', async (_req, res, next) => {
  try {
    const data = await readDb();
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.put('/api/state', saveState);
app.post('/api/state', saveState);

app.post('/api/state/reset', async (_req, res, next) => {
  try {
    const saved = await writeDb(defaultDatabase);

    res.json({
      ok: true,
      state: saved,
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/ai/generate', async (req, res, next) => {
  try {
    if (!GROQ_API_KEY) {
      return res.status(500).json({
        ok: false,
        error: 'GROQ_API_KEY não configurada no backend/.env.',
      });
    }

    const prompt = String(req.body?.prompt || '').trim();

    if (!prompt) {
      return res.status(400).json({
        ok: false,
        error: 'Prompt é obrigatório.',
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          {
            role: 'system',
            content:
              'Você é a IA Integrar, assistente interno da Chapa Integrar no DCE UFOP. Responda sempre em português do Brasil, com linguagem clara, organizada, direta, institucional e sem inventar dados.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.55,
        max_tokens: 1400,
      }),
    });

    clearTimeout(timeout);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        error: data?.error?.message || 'Erro ao consultar a API da Groq.',
        details: data,
      });
    }

    const text = data?.choices?.[0]?.message?.content || '';

    if (!text) {
      return res.status(500).json({
        ok: false,
        error: 'A Groq respondeu, mas não retornou texto.',
        details: data,
      });
    }

    res.json({
      ok: true,
      text,
      model: GROQ_MODEL,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      return res.status(504).json({
        ok: false,
        error: 'Tempo esgotado ao consultar a IA.',
      });
    }

    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);

  res.status(500).json({
    ok: false,
    error: error.message || 'Erro interno no backend.',
  });
});

app.listen(PORT, HOST, async () => {
  await ensureDbFile();

  console.log(`Backend rodando em http://${HOST}:${PORT}`);
  console.log(`Persistência: ${DB_FILE}`);
  console.log(`Arquivo .env lido de: ${ENV_FILE}`);
  console.log(`IA Groq: ${GROQ_API_KEY ? 'ativada' : 'desativada - configure GROQ_API_KEY no backend/.env'}`);
  console.log(`Modelo Groq: ${GROQ_MODEL}`);
});