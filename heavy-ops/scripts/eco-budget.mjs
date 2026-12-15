// Budget environnemental du miroir heavy-ops, vérifié à chaque PR (voir .github/workflows/eco-ci.yml).
// Prérequis : le backend tourne sur http://localhost:4100.
import { readFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const API = process.env.API_URL ?? 'http://localhost:4100';
const results = [];

function check(name, ok, detail) {
  results.push({ name, ok, detail });
}

// node:http plutôt que fetch : fetch ajoute « Cache-Control: no-cache » aux requêtes
// conditionnelles, ce qui empêche le serveur de répondre 304.
function size(url, headers = {}) {
  return new Promise((resolve, reject) => {
    http
      .get(API + url, { headers }, (response) => {
        let bytes = 0;
        response.on('data', (chunk) => (bytes += chunk.length));
        response.on('end', () =>
          resolve({ status: response.statusCode, bytes, etag: response.headers.etag, cache: response.headers['cache-control'] })
        );
      })
      .on('error', reject);
  });
}

// BP2 (RWEB0013, RWEB0017) - Pagination : une page de dossiers reste légère.
const records = await size('/api/records?page=1&limit=10');
check('BP2 /api/records paginé ≤ 15 Ko', records.bytes <= 15 * 1024, (records.bytes / 1024).toFixed(1) + ' Ko');

const summary = await size('/api/records/summary');
check('BP2 /api/records/summary ≤ 10 Ko', summary.bytes <= 10 * 1024, (summary.bytes / 1024).toFixed(1) + ' Ko');

// BP3 (RWEB0074, RWEB0075, RWEB0072) - Cache : plus de no-store, et revalidation par ETag (réponse 304 sans données).
check('BP3 pas de Cache-Control no-store sur l\'API', !String(records.cache).includes('no-store'), String(records.cache));
const revalidated = await size('/api/records?page=1&limit=10', { 'If-None-Match': records.etag ?? '' });
check('BP3 revalidation ETag → 304', revalidated.status === 304, 'statut ' + revalidated.status);

const dashboard = await size('/api/dashboard');
const dashboardAgain = await size('/api/dashboard', { 'If-None-Match': dashboard.etag ?? '' });
check('BP3 /api/dashboard stable → 304', dashboardAgain.status === 304, 'statut ' + dashboardAgain.status);

// BP1 (RWEB0021, RWEB0047) - Pas de polling : aucun setInterval dans le front.
const appSource = readFileSync(path.join(process.cwd(), 'frontend', 'src', 'OpsApp.tsx'), 'utf8');
check('BP1 aucun setInterval (polling) dans le front', !appSource.includes('setInterval('), appSource.includes('setInterval(') ? 'setInterval trouvé' : 'ok');

console.log('\nBudget éco-conception heavy-ops\n');
for (const result of results) {
  console.log((result.ok ? '✅' : '❌') + ' ' + result.name + ' : ' + result.detail);
}

if (results.some((result) => !result.ok)) {
  console.error('\nBudget dépassé : la PR introduit une régression.');
  process.exit(1);
}
console.log('\nBudget respecté.');
