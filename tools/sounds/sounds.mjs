// Search and download free sound effects, music and images.
// No account needed: everything goes through the Openverse API, and "sfx" is
// limited to Freesound, the largest free sound effects library.
//
//   node tools/sounds/sounds.mjs search sfx "whoosh"
//   node tools/sounds/sounds.mjs search music "upbeat" --max 10
//   node tools/sounds/sounds.mjs get sfx <id>
//
// Options: --max N (1-20), --cc0 (no credit needed)
// Only results that allow commercial use and editing are shown.
import { mkdir, writeFile, appendFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://api.openverse.org/v1';
const ASSETS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets');
const MAX_BYTES = 100 * 1024 * 1024;
const TYPES = {
  sfx: { endpoint: 'audio', folder: 'sfx', params: { source: 'freesound' } },
  music: { endpoint: 'audio', folder: 'music', params: { category: 'music' } },
  image: { endpoint: 'images', folder: 'images', params: {} },
};
const EXT = {
  'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/ogg': 'ogg', 'application/ogg': 'ogg',
  'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/flac': 'flac', 'audio/x-flac': 'flac',
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
  'image/svg+xml': 'svg',
};

const fail = (msg) => { throw new Error(msg); };
const exists = (file) => access(file).then(() => true, () => false);

async function request(url, timeout = 30000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (res.status === 429) fail('Openverse rate limit reached. Wait a while and try again.');
  if (!res.ok) fail(`Request failed (${res.status}) for ${url}`);
  return res;
}

async function search(type, query, { max, cc0 }) {
  const params = new URLSearchParams({ q: query, page_size: String(max), ...type.params });
  if (cc0) params.set('license', 'cc0');
  else params.set('license_type', 'commercial,modification');
  const { results } = await (await request(`${API}/${type.endpoint}/?${params}`)).json();
  if (!results.length) return console.log('No results. Try a simpler word.');
  for (const r of results) {
    const length = r.duration ? `${(r.duration / 1000).toFixed(1)}s` : '';
    console.log(`${r.id}  ${r.license.toUpperCase().padEnd(6)} ${length.padStart(7)}  ${r.title} - ${r.creator ?? 'unknown'}`);
  }
}

async function get(type, id) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) fail('That is not a valid result id. Run a search first.');
  const item = await (await request(`${API}/${type.endpoint}/${id}/`)).json();
  if (/nc|nd/.test(item.license)) fail(`Licence ${item.license} does not allow commercial use or editing.`);
  if (!item.url.startsWith('https://')) fail('Refusing a download that is not HTTPS.');

  const res = await request(item.url, 120000);
  const mime = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  const ext = EXT[mime] ?? fail(`Unexpected file type: ${mime || 'none'}`);
  if (Number(res.headers.get('content-length')) > MAX_BYTES) fail('File is larger than 100 MB.');
  const data = Buffer.from(await res.arrayBuffer());
  if (!data.length || data.length > MAX_BYTES) fail('File is empty or larger than 100 MB.');

  const slug = (item.title ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'untitled';
  const folder = path.join(ASSETS, type.folder);
  const file = path.join(folder, `${slug}-${id.slice(0, 8)}.${ext}`);
  if (await exists(file)) return console.log(`Already downloaded: ${file}`);
  await mkdir(folder, { recursive: true });
  await writeFile(file, data, { flag: 'wx' });

  const credits = path.join(ASSETS, 'CREDITS.md');
  if (!(await exists(credits))) {
    await writeFile(credits, '# Credits\n\nSource and licence of each downloaded file. CC0 and PDM need no credit; BY and BY-SA do.\n\n');
  }
  const oneLine = (s) => String(s ?? '').replace(/\s+/g, ' ');
  await appendFile(credits, `- \`${type.folder}/${path.basename(file)}\` (${item.license.toUpperCase()}): ${oneLine(item.attribution)} Source: ${oneLine(item.foreign_landing_url)}\n`);
  console.log(`Saved: ${file}\nLicence: ${item.license.toUpperCase()}\nCredit: ${oneLine(item.attribution)}`);
}

const args = process.argv.slice(2);
const cc0 = args.includes('--cc0');
let max = 8;
const maxAt = args.indexOf('--max');
if (maxAt >= 0) max = Math.min(20, Math.max(1, Number(args.splice(maxAt, 2)[1]) || 8));
const [command, kind, ...rest] = args.filter((a) => a !== '--cc0');
const text = rest.join(' ');

try {
  if (!['search', 'get'].includes(command) || !Object.hasOwn(TYPES, kind ?? '') || !text) {
    fail('Usage: sounds.mjs search|get sfx|music|image "<words>|<id>" [--max N] [--cc0]');
  }
  await (command === 'search' ? search(TYPES[kind], text, { max, cc0 }) : get(TYPES[kind], text));
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exitCode = 1;
}
