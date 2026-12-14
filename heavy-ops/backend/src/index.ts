import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, watch } from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..');

// US3 - Les fichiers JSON sont lus une seule fois puis gardés en mémoire.
// Le cache est vidé quand un fichier de data/ change (voir watch plus bas).
const jsonCache = new Map<string, unknown>();
// Date de la dernière modification des données : stable tant que rien ne change, donc ETag stable.
let dataUpdatedAt = new Date().toISOString();

function readJson(relativePath: string) {
  if (!jsonCache.has(relativePath)) {
    jsonCache.set(relativePath, JSON.parse(readFileSync(path.join(projectRoot, relativePath), 'utf8')));
  }
  return jsonCache.get(relativePath) as any;
}

const app = express();
app.use(cors());
app.use(express.json());
// US4 - Logs sobres : par défaut, seules les erreurs et les requêtes lentes (> 500 ms) sont écrites.
// LOG_LEVEL=debug réactive le journal complet, utile en développement.
const LOG_LEVEL = process.env.LOG_LEVEL ?? 'warn';
const SLOW_REQUEST_MS = 500;

app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    // Le flux SSE reste ouvert longtemps : ce n'est pas une requête lente.
    if (req.path === '/api/events') return;
    if (LOG_LEVEL === 'debug' || res.statusCode >= 500 || duration > SLOW_REQUEST_MS) {
      console.log('[ops-api] ' + req.method + ' ' + req.url + ' ' + res.statusCode + ' ' + duration + 'ms');
    }
  });
  next();
});
// US3 - Fichiers statiques : gardés 7 jours en cache par le navigateur (ETag pour revalider ensuite).
app.use('/assets', express.static(path.join(projectRoot, 'assets'), { maxAge: '7d' }));
// US3 - API : plus de no-store. Le navigateur revalide avec l'ETag ; si rien n'a changé,
// le serveur répond 304 sans renvoyer les données.
app.set('etag', 'strong');
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache');
  next();
});

app.post('/api/session', (_req, res) => {
  res.json({ token: 'training-session', user: 'eco-learner', expiresIn: 3600 });
});

app.get('/api/dashboard', (_req, res) => {
  const analytics = readJson('data/analytics.json');
  res.json({
    summary: analytics.summary,
    charts: analytics.charts,
    logs: analytics.logs.slice(0, 20),
    generatedAt: dataUpdatedAt
  });
});

type RecordRow = {
  id: string;
  team: string;
  status: string;
  score: number;
  history: unknown[];
};

// US2 - Pagination côté serveur : on n'envoie que les dossiers affichés (10 par page).
app.get('/api/records', (req, res) => {
  const records = readJson('data/records.json') as RecordRow[];
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const start = (page - 1) * limit;
  res.json({ items: records.slice(start, start + limit), total: records.length, page, limit });
});

// US2 - Les statistiques sont calculées côté serveur : le navigateur n'a plus besoin de toute la liste.
app.get('/api/records/summary', (_req, res) => {
  const records = readJson('data/records.json') as RecordRow[];
  const statusCounts: Record<string, number> = {};
  const teams: Record<string, { total: number; scoreTotal: number; warningCount: number; reviewCount: number }> = {};

  records.forEach((record) => {
    statusCounts[record.status] = (statusCounts[record.status] ?? 0) + 1;
    const team = (teams[record.team] ??= { total: 0, scoreTotal: 0, warningCount: 0, reviewCount: 0 });
    team.total += 1;
    team.scoreTotal += record.score;
    if (record.status === 'warning') team.warningCount += 1;
    if (record.status === 'review') team.reviewCount += 1;
  });

  const urgent = records
    .filter((record) => record.status !== 'ok' || record.score >= 70)
    .sort((left, right) => right.score + right.history.length * 4 - (left.score + left.history.length * 4))
    .slice(0, 6);

  res.json({
    statusCounts,
    teams: Object.entries(teams).map(([key, team]) => ({
      key,
      total: team.total,
      average: Math.round(team.scoreTotal / team.total),
      warningCount: team.warningCount,
      reviewCount: team.reviewCount
    })),
    urgent
  });
});

app.get('/api/analytics', (_req, res) => {
  res.json(readJson('data/analytics.json'));
});

app.get('/api/settings', (_req, res) => {
  const analytics = readJson('data/analytics.json');
  res.json(analytics.settings);
});

// US1 - Server-Sent Events : le serveur prévient le navigateur quand les données changent,
// au lieu que le navigateur redemande toutes les données toutes les 5 secondes (polling).
const eventClients = new Set<express.Response>();

app.get('/api/events', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();
  eventClients.add(res);
  req.on('close', () => eventClients.delete(res));
});

let notifyTimer: NodeJS.Timeout | undefined;
watch(path.join(projectRoot, 'data'), () => {
  // Plusieurs événements arrivent pour une seule écriture de fichier : on les regroupe.
  jsonCache.clear();
  dataUpdatedAt = new Date().toISOString();
  clearTimeout(notifyTimer);
  notifyTimer = setTimeout(() => {
    for (const client of eventClients) {
      client.write('event: update\ndata: {}\n\n');
    }
  }, 300);
});

app.listen(4100, () => {
  console.log('heavy-ops backend running on http://localhost:4100');
});
