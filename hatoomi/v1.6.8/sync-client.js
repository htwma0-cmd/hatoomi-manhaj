/*
 * Hatoomi sync client: device sync through a pairing link.
 * Browser ES module, no dependencies. Needs a secure context (https or localhost).
 *
 * ---------------------------------------------------------------------------
 * PAIRING LINK
 * ---------------------------------------------------------------------------
 *   https://<app>/#sync=HAT-XXXXXX.<secret>
 *
 * code    HAT- and 6 characters: the address of the data on the server.
 * secret  32 characters (160 random bits): the encryption key is made from it.
 *         It stays after '#', the part of a link that browsers never send.
 * Both use only ABCDEFGHJKLMNPQRSTUVWXYZ23456789 (no I, O, 0 or 1).
 *
 * ---------------------------------------------------------------------------
 * SERVER CONTRACT
 * ---------------------------------------------------------------------------
 * Record = {
 *   version:    integer, 1 on the first save, then +1 on every save,
 *   updatedAt:  ISO 8601 UTC string, when the state was last edited (else saved),
 *   salt:       base64, 16 random bytes (PBKDF2 salt),
 *   iv:         base64, 12 random bytes, new for every save (AES-GCM nonce),
 *   ciphertext: base64, AES-GCM output with its 16-byte tag at the end
 * }
 *
 * GET  /api/sync/<code>   200 + Record
 *                         200 + {"version":0,"data":null} when nothing is saved
 * POST /api/sync/<code>   JSON body = Record; saves it unchanged, returns {ok:true}
 *
 * The server must limit GET and POST requests per IP address and answer 429
 * above the limit. One sync makes up to 2 requests.
 * Responses must not be cached (Cache-Control: no-store).
 * A 404 means that the sync service itself is missing.
 *
 * Optional: the server may answer a POST with 409 when body.version is not
 * greater than the stored version. The client reports that as CONFLICT. Without
 * it, two devices saving in the same instant can overwrite each other.
 *
 * ---------------------------------------------------------------------------
 * ENCRYPTION, AND ITS LIMITS
 * ---------------------------------------------------------------------------
 * key = PBKDF2-SHA256(secret, salt, 200000 iterations) -> AES-GCM 256.
 * The plaintext is JSON.stringify(state).
 *
 * The server never receives the secret, so it cannot read the data. Limits:
 * - Whoever guesses a code cannot read its data, but can replace the server
 *   copy. That is what the rate limit is for. This client refuses a copy that
 *   it cannot decrypt, so the data on the devices stays as it is.
 * - Whoever has the link can read and change the data. Treat it as a password.
 * - The app's own code comes from the same server, so this does not protect
 *   against someone who can change the app itself.
 *
 * ---------------------------------------------------------------------------
 * PUBLIC API
 * ---------------------------------------------------------------------------
 * createCode()        -> {code, link}: a new random pairing (does not connect)
 * await connect(link) -> {code, hasRemote: true | false | null, message}
 *                        Takes the link, or only its part after '#'. If the
 *                        server has data that this secret cannot decrypt, it
 *                        throws DECRYPT and the previous pairing stays.
 *                        null = server not reachable: saved, not checked yet.
 * getLink()           -> this device's link, to pair another device, or null
 * await push(state)   -> upload, replacing the server copy
 * await pull()        -> {action:'pulled', state, version, updatedAt} or
 *                        {action:'empty', state:null}
 * await sync(state, {strategy, updatedAt})
 *   strategy 'newest' (default)
 *     only this device changed    -> upload
 *     only the server changed     -> download
 *     both changed                -> the later edit time wins; needs the local
 *                                    edit time, from options.updatedAt or
 *                                    state.updatedAt (ISO string or ms).
 *                                    Without one: throws CONFLICT, no guessing.
 *   strategy 'local' | 'remote'   -> that side wins
 * getStatus()         -> {connected, code, online, busy, lastSyncAt, version,
 *                         pending, needsChoice, lastError}; never the secret
 *
 * push/sync results: {action, state, version, updatedAt, conflict, discarded,
 * message}, action = 'pushed' | 'pulled' | 'none' | 'queued'. `discarded` is
 * the losing state of a conflict, so the caller can keep a backup.
 *
 * RULES FOR CALLERS
 * - When action is 'pulled', replace the app state with `state`. The client then
 *   assumes this device holds that version.
 * - On a new device, use pull() or strategy 'remote' the first time.
 * - When the page opens with '#sync=' in its address, remove it from the address
 *   bar (history.replaceState) and ask the person before calling connect().
 *   A stranger's link would send this device's data to the stranger.
 * - 'hatoomi.sync' in localStorage holds the secret. Keep that key out of the
 *   synced state, backup files and logs.
 *
 * Failures throw SyncError: .message is Arabic and ready to show, .code is
 * NOT_CONNECTED | BAD_LINK | BAD_STATE | BAD_STRATEGY | OFFLINE | SERVER |
 * RATE_LIMIT | NO_SERVICE | TOO_LARGE | BAD_RESPONSE | DECRYPT | CONFLICT |
 * STORAGE | UNSUPPORTED.
 *
 * QUEUE: when the server is not reachable, fails or answers 429, push and sync
 * ('newest', 'local') keep the latest state and return action 'queued'. It is
 * sent on the browser's 'online' event and when the module loads. It never
 * overwrites a server copy that changed meanwhile: it then waits with
 * needsChoice = true until the app calls push/pull/sync.
 *
 * Every status change fires a 'hatoomi-sync' event on window, detail = getStatus().
 */

const STORE_KEY = 'hatoomi.sync';
const API_PATH = '/api/sync/';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 symbols, so byte % 32 is unbiased
const LINK_PATTERN = /\b(HAT-[A-HJ-NP-Z2-9]{6})\.([A-HJ-NP-Z2-9]{32})\b/;
const ITERATIONS = 200000;
const TIMEOUT_MS = 15000;
const STRATEGIES = ['newest', 'local', 'remote'];
const STATUS_ERRORS = { 404: 'NO_SERVICE', 405: 'NO_SERVICE', 409: 'CONFLICT', 413: 'TOO_LARGE', 429: 'RATE_LIMIT' };

const MESSAGES = {
  NOT_CONNECTED: 'لم يتم ربط الجهاز بعد. استخدم رابط الربط من جهازك الآخر أو أنشئ رابطاً جديداً.',
  BAD_LINK: 'رابط الربط غير صحيح أو ناقص. انسخه كاملاً من الجهاز الآخر، فالرمز القصير وحده لا يكفي.',
  BAD_STATE: 'تعذّرت المزامنة: البيانات غير صالحة للحفظ.',
  BAD_STRATEGY: 'تعذّرت المزامنة: طريقة حل التعارض غير معروفة.',
  OFFLINE: 'لا يوجد اتصال بالخادم. تحقق من الإنترنت ثم أعد المحاولة.',
  SERVER: 'الخادم لا يستجيب بشكل صحيح الآن. أعد المحاولة بعد قليل.',
  RATE_LIMIT: 'محاولات كثيرة في وقت قصير. انتظر قليلاً ثم أعد المحاولة.',
  NO_SERVICE: 'خدمة المزامنة غير متاحة على الخادم.',
  TOO_LARGE: 'حجم البيانات أكبر مما يقبله الخادم.',
  BAD_RESPONSE: 'وصل رد غير مفهوم من الخادم، ولم يتغير شيء على جهازك.',
  DECRYPT: 'تعذّر فك تشفير البيانات المحفوظة على الخادم، ولم يتغير شيء. تأكد من رابط الربط، وإذا تكرر ذلك فأنشئ رابطاً جديداً.',
  CONFLICT: 'تغيّرت البيانات على هذا الجهاز وعلى جهاز آخر. اختر أي نسخة تريد الاحتفاظ بها.',
  STORAGE: 'تعذّر الحفظ على هذا الجهاز. قد تكون مساحة التخزين ممتلئة.',
  UNSUPPORTED: 'المتصفح لا يدعم التشفير هنا. افتح التطبيق عبر رابط https.',
};

export class SyncError extends Error {
  constructor(code, cause) {
    super(MESSAGES[code], cause ? { cause } : undefined);
    this.name = 'SyncError';
    this.code = code;
  }
}

// The local state is fine and the same request may work later.
const canRetry = err => ['OFFLINE', 'SERVER', 'RATE_LIMIT'].includes(err.code);

/* ===== Local record: code, secret, salt, last synced version, queue ===== */

function load() {
  try {
    const meta = JSON.parse(localStorage.getItem(STORE_KEY));
    return meta && [meta.code, meta.secret, meta.salt].every(v => typeof v === 'string') ? meta : null;
  } catch { return null; }
}

function save(meta) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(meta)); }
  catch (err) { throw new SyncError('STORAGE', err); }
}

function requireMeta() {
  const meta = load();
  if (!meta) throw new SyncError('NOT_CONNECTED');
  return meta;
}

/* ===== Encoding and crypto ===== */

function toBase64(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}
const fromBase64 = text => Uint8Array.from(atob(text), ch => ch.charCodeAt(0));
const randomBytes = n => crypto.getRandomValues(new Uint8Array(n));
const randomText = n => Array.from(randomBytes(n), b => ALPHABET[b % ALPHABET.length]).join('');

function requireCrypto() {
  if (!globalThis.crypto || !crypto.subtle) throw new SyncError('UNSUPPORTED');
}

let cachedKey = { id: '', key: null }; // PBKDF2 is slow on purpose; keep the last key in memory only

async function deriveKey(secret, salt) {
  const id = secret + '|' + salt;
  if (cachedKey.id !== id) {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(salt), iterations: ITERATIONS },
      material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    cachedKey = { id, key };
  }
  return cachedKey.key;
}

async function encrypt(secret, salt, text) {
  const key = await deriveKey(secret, salt);
  const iv = randomBytes(12);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
  return { salt, iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(data)) };
}

async function decrypt(secret, record) {
  try {
    const key = await deriveKey(secret, record.salt);
    const data = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(record.iv) }, key, fromBase64(record.ciphertext));
    return JSON.parse(new TextDecoder().decode(data));
  } catch (err) { throw new SyncError('DECRYPT', err); }
}

// Hash with sorted keys, so the same data in another key order counts as equal.
async function hashOf(value) {
  const sorted = JSON.stringify(value, (key, v) => (v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v));
  return toBase64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sorted))));
}

/* ===== Server: only the code and the encrypted record are ever sent ===== */

async function request(code, options) {
  if (globalThis.navigator && navigator.onLine === false) throw new SyncError('OFFLINE');
  let response;
  try {
    response = await fetch(API_PATH + encodeURIComponent(code),
      { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS), ...options });
  } catch (err) { throw new SyncError('OFFLINE', err); }
  if (!response.ok) throw new SyncError(STATUS_ERRORS[response.status] || 'SERVER');
  try { return await response.json(); }
  catch (err) { throw new SyncError(err instanceof SyntaxError ? 'BAD_RESPONSE' : 'OFFLINE', err); }
}

// The stored record, or null when nothing is saved for this code yet.
async function fetchRecord(code) {
  const r = await request(code);
  if (r && r.version === 0 && r.data === null) return null;
  const valid = r && Number.isSafeInteger(r.version) && r.version > 0 && toTime(r.updatedAt) !== null &&
    [r.salt, r.iv, r.ciphertext].every(v => typeof v === 'string' && v);
  if (!valid) throw new SyncError('BAD_RESPONSE');
  return r;
}

async function sendRecord(code, record) {
  const reply = await request(code, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(record),
  });
  if (!reply || reply.ok !== true) throw new SyncError('BAD_RESPONSE');
}

/* ===== Sync steps ===== */

function toTime(value) {
  const time = typeof value === 'number' ? value : typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isFinite(time) && Math.abs(time) <= 8.64e15 ? time : null;
}

// Plain JSON copy of the caller's state, its hash and its edit time.
async function snapshot(state, updatedAt) {
  let text;
  try { text = JSON.stringify(state); } catch (err) { throw new SyncError('BAD_STATE', err); }
  if (text === undefined) throw new SyncError('BAD_STATE');
  const copy = JSON.parse(text);
  const time = toTime(updatedAt) ?? toTime(copy && copy.updatedAt);
  return { state: copy, text, hash: await hashOf(copy), time };
}

const remoteMoved = (meta, record) =>
  record.version !== meta.version || toTime(record.updatedAt) !== toTime(meta.updatedAt);

// Remember which version this device now holds. This also clears the queue.
function markSynced(meta, record, hash) {
  save({
    ...meta, salt: record.salt, version: record.version, updatedAt: record.updatedAt,
    hash, lastSyncAt: new Date().toISOString(), pending: null, needsChoice: false,
  });
}

async function upload(meta, local, remote) {
  const record = {
    version: Math.max(remote ? remote.version : 0, meta.version || 0) + 1,
    updatedAt: new Date(local.time ?? Date.now()).toISOString(),
    ...await encrypt(meta.secret, meta.salt, local.text),
  };
  await sendRecord(meta.code, record);
  markSynced(meta, record, local.hash);
  return record;
}

const result = (action, state, record, message, extra) => ({
  action, state, version: record.version, updatedAt: record.updatedAt,
  conflict: false, discarded: null, message, ...extra,
});

const emptyResult = () =>
  result('empty', null, { version: null, updatedAt: null }, 'لا توجد بيانات محفوظة على الخادم بعد.');

async function runSync(meta, local, strategy) {
  const remote = await fetchRecord(meta.code);
  const pushed = async extra =>
    result('pushed', local.state, await upload(meta, local, remote), 'تم رفع بياناتك.', extra);
  if (!remote) return strategy === 'remote' ? emptyResult() : pushed();

  // Decrypt before any upload: a wrong secret must never overwrite someone's data.
  const remoteState = await decrypt(meta.secret, remote);
  const remoteHash = await hashOf(remoteState);
  const pulled = extra => {
    markSynced(meta, remote, remoteHash);
    return result('pulled', remoteState, remote, 'تم تنزيل أحدث نسخة.', extra);
  };

  if (remoteHash === local.hash) {
    markSynced(meta, remote, remoteHash);
    return result('none', local.state, remote, 'بياناتك متزامنة بالفعل.');
  }
  if (strategy === 'local') return pushed();
  if (strategy === 'remote') return pulled();
  if (!remoteMoved(meta, remote)) return pushed();
  if (local.hash === meta.hash) return pulled();

  // Both sides changed since this device last synced.
  if (local.time === null) throw new SyncError('CONFLICT');
  return local.time > toTime(remote.updatedAt)
    ? pushed({ conflict: true, discarded: remoteState })
    : pulled({ conflict: true, discarded: local.state });
}

async function syncOrQueue(localState, strategy, updatedAt) {
  requireCrypto();
  const meta = requireMeta();
  const local = await snapshot(localState, updatedAt);
  try {
    return await runSync(meta, local, strategy);
  } catch (err) {
    if (!canRetry(err) || strategy === 'remote') throw err;
    save({ ...meta, pending: { state: local.state, time: local.time }, needsChoice: false });
    return result('queued', local.state, meta, err.code === 'OFFLINE'
      ? 'لا يوجد اتصال بالخادم. حُفظت آخر مزامنة وستُرسل عند عودة الاتصال.'
      : err.message + ' حُفظت آخر مزامنة على هذا الجهاز.');
  }
}

// Send the queued state, but only when nobody else changed the server copy.
async function flushQueue() {
  const meta = load();
  if (!meta || !meta.pending || meta.needsChoice) return;
  requireCrypto();
  const local = await snapshot(meta.pending.state, meta.pending.time);
  const remote = await fetchRecord(meta.code);
  if (!remote || !remoteMoved(meta, remote)) { await upload(meta, local, remote); return; }
  // The earlier upload may have arrived although its reply was lost.
  const remoteHash = await hashOf(await decrypt(meta.secret, remote));
  if (remoteHash === local.hash) { markSynced(meta, remote, remoteHash); return; }
  save({ ...meta, needsChoice: true });
  throw new SyncError('CONFLICT');
}

/* ===== One operation at a time ===== */

let tail = Promise.resolve();
let running = 0;
let lastError = null;

function announce() {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('hatoomi-sync', { detail: getStatus() }));
}

function enqueue(task) {
  running++;
  announce();
  const job = tail.then(task).then(
    value => { lastError = null; return value; },
    err => { lastError = { code: err.code || 'UNKNOWN', message: err.message }; throw err; },
  ).finally(() => { running--; announce(); });
  tail = job.catch(() => {});
  return job;
}

/* ===== Public API ===== */

const linkFor = (code, secret) => `${location.origin}${location.pathname}#sync=${code}.${secret}`;

function parseLink(link) {
  const match = LINK_PATTERN.exec(String(link ?? '').toUpperCase());
  if (!match) throw new SyncError('BAD_LINK');
  return { code: match[1], secret: match[2] };
}

export function createCode() {
  const code = 'HAT-' + randomText(6);
  return { code, link: linkFor(code, randomText(32)) };
}

export function getLink() {
  const meta = load();
  return meta ? linkFor(meta.code, meta.secret) : null;
}

export function connect(link) {
  return enqueue(async () => {
    requireCrypto();
    const { code, secret } = parseLink(link);
    const current = load();
    const meta = current && current.code === code && current.secret === secret ? current : {
      code, secret, salt: toBase64(randomBytes(16)), version: null, updatedAt: null,
      hash: null, lastSyncAt: null, pending: null, needsChoice: false,
    };
    try {
      const remote = await fetchRecord(code);
      if (remote) await decrypt(secret, remote); // a wrong secret fails here, before anything is saved
      save(meta);
      return {
        code, hasRemote: !!remote,
        message: remote ? 'تم الربط، وتوجد بيانات محفوظة على الخادم.' : 'تم الربط، ولا توجد بيانات محفوظة على الخادم بعد.',
      };
    } catch (err) {
      if (!canRetry(err)) throw err;
      save(meta);
      return { code, hasRemote: null, message: 'حُفظ الربط على هذا الجهاز، لكن لم يتم التحقق منه بعد. ' + err.message };
    }
  });
}

export function push(localState) {
  return enqueue(() => syncOrQueue(localState, 'local'));
}

export function pull() {
  return enqueue(async () => {
    requireCrypto();
    const meta = requireMeta();
    const remote = await fetchRecord(meta.code);
    if (!remote) return emptyResult();
    const state = await decrypt(meta.secret, remote);
    markSynced(meta, remote, await hashOf(state));
    return result('pulled', state, remote, 'تم تنزيل بياناتك.');
  });
}

export function sync(localState, { strategy = 'newest', updatedAt } = {}) {
  return enqueue(() => {
    if (!STRATEGIES.includes(strategy)) throw new SyncError('BAD_STRATEGY');
    return syncOrQueue(localState, strategy, updatedAt);
  });
}

export function getStatus() {
  const meta = load();
  return {
    connected: !!meta,
    code: meta ? meta.code : null,
    online: !(globalThis.navigator && navigator.onLine === false),
    busy: running > 0,
    lastSyncAt: meta ? meta.lastSyncAt : null,
    version: meta ? meta.version : null,
    pending: !!(meta && meta.pending),
    needsChoice: !!(meta && meta.needsChoice),
    lastError,
  };
}

if (typeof window !== 'undefined') {
  const retry = () => {
    const meta = load();
    if (meta && meta.pending && !meta.needsChoice) enqueue(flushQueue).catch(() => {}); // kept in lastError
  };
  window.addEventListener('online', retry);
  if (navigator.onLine !== false) retry();
}
