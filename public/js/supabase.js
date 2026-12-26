// supabase.js — Supabase client: Auth + lưu lịch sử thi
// Project: 2tf529-study | Region: ap-southeast-1 (Singapore)

const SUPABASE_URL = 'https://eeufhhlokhymbbprbfqe.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVldWZoaGxva2h5bWJicHJiZnFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc1NDYzMTEsImV4cCI6MjEwMzEyMjMxMX0.ShQkBcrXbLcqflz-u1s8YeyuOeRZ-zDiUsVWW15Kaxg';

(() => {
const SESSION_KEY = 'sb_session';
const REFRESH_LOCK = '2tf529:supabase-refresh';
let refreshFlight;
let refreshCooldown;
let authEpoch = 0;
let callbackError = '';

function requestError(message, status = 0, retryAfter = null) {
  return Object.assign(new Error(message), { status, retryAfter });
}

async function rawRequest(path, { token, ...options } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`,
    ...options.headers,
  };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(SUPABASE_URL + path, { ...options, headers, signal: controller.signal, cache: 'no-store' });
    const text = await response.text();
    if (!response.ok) throw requestError(`Supabase error ${response.status}: ${text.slice(0, 1024)}`, response.status, response.headers.get('Retry-After'));
    return text ? JSON.parse(text) : null;
  } catch (error) {
    if (error.status) throw error;
    throw requestError(error.name === 'AbortError' ? 'Máy chủ phản hồi quá chậm.' : 'Không kết nối được với Supabase.');
  } finally { clearTimeout(timer); }
}

function getSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    return session?.access_token && session?.user?.id ? session : null;
  } catch { return null; }
}
function getUser() { return getSession()?.user || null; }
function saveSession(session) {
  const previous = getUser()?.id;
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
  if (previous !== session?.user?.id) authChanged();
}
function authChanged() {
  observedUser = getUser()?.id;
  clearTimeout(syncTimer);
  queryCache.clear();
  refreshCooldown = null;
  updateAuthUI();
  window.dispatchEvent(new CustomEvent('study-auth-change', { detail: { userId: getUser()?.id || null } }));
  scheduleSync();
}
const expiresSoon = (session, seconds = 60) => session.expires_at && Date.now() / 1000 >= session.expires_at - seconds;

async function refreshSessionIfNeeded(rejectedToken) {
  const initial = getSession();
  if (!initial) return null;
  if (!expiresSoon(initial) && initial.access_token !== rejectedToken) return initial;
  if (refreshFlight?.userId === initial.user.id) return refreshFlight.promise;
  if (refreshCooldown?.userId === initial.user.id && refreshCooldown.until > Date.now()) {
    if (!rejectedToken && !expiresSoon(initial, 5)) return initial;
    throw refreshCooldown.error;
  }
  const epoch = authEpoch;
  const run = async () => {
    const session = getSession();
    if (epoch !== authEpoch || session?.user?.id !== initial.user.id) return null;
    if (!expiresSoon(session) && session.access_token !== rejectedToken) return session;
    if (!session.refresh_token) { saveSession(null); return null; }
    const stillCurrent = () => epoch === authEpoch && getSession()?.refresh_token === session.refresh_token &&
      getUser()?.id === session.user.id;
    try {
      const payload = await rawRequest('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST', body: JSON.stringify({ refresh_token: session.refresh_token }),
      });
      if (!stillCurrent()) return getSession();
      if (!payload?.access_token || (payload.user && payload.user.id !== session.user.id)) return null;
      const next = {
        ...session, ...payload, user: payload.user || session.user,
        expires_at: payload.expires_at || Math.floor(Date.now() / 1000) + (payload.expires_in || 3600),
      };
      saveSession(next);
      refreshCooldown = null;
      return next;
    } catch (error) {
      if (!stillCurrent()) return getSession();
      if ([400, 401, 403].includes(error.status)) { saveSession(null); return null; }
      refreshCooldown = { userId: session.user.id, until: Date.now() + delayFor(error, 2), error };
      if (!rejectedToken && !expiresSoon(session, 5)) return session;
      throw error;
    }
  };
  const promise = (navigator.locks ? navigator.locks.request(REFRESH_LOCK, run) : run());
  refreshFlight = { userId: initial.user.id, promise };
  try { return await promise; }
  finally { if (refreshFlight?.promise === promise) refreshFlight = null; }
}

async function authenticated(path, userId, options) {
  function tokenOf(session) {
    if (!userId || session?.user?.id !== userId || getUser()?.id !== userId) {
      throw requestError('Phiên đăng nhập không còn thuộc tài khoản này.', 401);
    }
    return session.access_token;
  }
  const first = tokenOf(await refreshSessionIfNeeded());
  try { return await rawRequest(path, { ...options, token: first }); }
  catch (error) {
    if (error.status !== 401 || getUser()?.id !== userId) throw error;
    const renewed = tokenOf(await refreshSessionIfNeeded(first));
    return rawRequest(path, { ...options, token: renewed });
  }
}

function acceptSession(payload, epoch) {
  if (epoch !== authEpoch) throw requestError('Phiên đăng nhập đã thay đổi. Vui lòng thử lại.', 401);
  if (!payload?.access_token || !payload.user?.id) throw requestError('Phiên đăng nhập không hợp lệ.', 401);
  const session = { ...payload, expires_at: payload.expires_at || Math.floor(Date.now() / 1000) + (payload.expires_in || 3600) };
  saveSession(session);
  return session;
}

async function signUpWithPassword({ username, email, password, graduationYear, firstChoice }) {
  const epoch = ++authEpoch;
  const redirect = location.origin + '/tai-khoan.html';
  const payload = await rawRequest(`/auth/v1/signup?redirect_to=${encodeURIComponent(redirect)}`, {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(), password,
      data: { username: username.trim(), full_name: username.trim(),
        graduation_year: String(graduationYear || ''), first_choice: (firstChoice || '').trim() },
    }),
  });
  if (payload?.access_token) acceptSession(payload, epoch);
  return payload;
}

async function signInWithPassword(email, password) {
  const address = (email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+$/.test(address)) throw new Error('Hãy nhập email dùng để đăng ký tài khoản.');
  const epoch = ++authEpoch;
  const payload = await rawRequest('/auth/v1/token?grant_type=password', {
    method: 'POST', body: JSON.stringify({ email: address, password }),
  });
  return acceptSession(payload, epoch);
}

async function updateProfile(data) {
  const uid = getUser()?.id;
  const allowed = ['username', 'full_name', 'first_choice', 'graduation_year', 'avatar_url', 'cover_url', 'background_url'];
  const patch = Object.fromEntries(allowed.filter(key => Object.hasOwn(data, key)).map(key => [key, data[key]]));
  const user = await authenticated('/auth/v1/user', uid, { method: 'PUT', body: JSON.stringify({ data: patch }) });
  const current = getSession();
  if (user?.id !== uid || current?.user?.id !== uid) throw new Error('Tài khoản đã thay đổi.');
  saveSession({ ...current, user });
  updateAuthUI();
  invalidateLeaderboard(uid);
  return user;
}

async function uploadProfileImage(blob, kind = 'avatar') {
  const uid = getUser()?.id;
  if (!(blob instanceof Blob) || blob.type !== 'image/webp' || blob.size > 2 * 1024 * 1024) throw new Error('Ảnh phải là WebP, tối đa 2 MiB.');
  if (!['avatar', 'cover', 'background'].includes(kind)) throw new Error('Loại ảnh không hợp lệ.');
  const objectPath = `${encodeURIComponent(uid || '')}/${kind}.webp`;
  await authenticated(`/storage/v1/object/profile-images/${objectPath}`, uid, {
    method: 'POST', headers: { 'Content-Type': 'image/webp', 'x-upsert': 'true' }, body: blob,
  });
  return `${SUPABASE_URL}/storage/v1/object/public/profile-images/${objectPath}?v=${Date.now()}`;
}

const PKCE_KEY = '2tf529:oauth-verifier';
const base64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function loginWithOAuth(provider) {
  if (!['discord', 'github'].includes(provider)) throw new Error('Nhà cung cấp đăng nhập không được hỗ trợ.');
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  sessionStorage.setItem(PKCE_KEY, JSON.stringify({ verifier, created: Date.now() }));
  const params = new URLSearchParams({ provider, redirect_to: location.origin + '/tai-khoan.html',
    code_challenge: base64url(new Uint8Array(challenge)), code_challenge_method: 's256' });
  location.assign(`${SUPABASE_URL}/auth/v1/authorize?${params}`);
}

async function logout() {
  const token = getSession()?.access_token;
  ++authEpoch;
  saveSession(null);
  if (token) await rawRequest('/auth/v1/logout?scope=local', { method: 'POST', token, keepalive: true }).catch(() => {});
}

async function handleAuthCallback() {
  if (location.pathname !== '/tai-khoan.html') return;
  const url = new URL(location.href);
  const hash = new URLSearchParams(url.hash.slice(1));
  const code = url.searchParams.get('code');
  if (!code && !hash.has('access_token') && !url.searchParams.has('error')) return;
  for (const key of ['code', 'error', 'error_code', 'error_description']) url.searchParams.delete(key);
  if (hash.has('access_token')) url.hash = '';
  history.replaceState(null, '', url.pathname + url.search + url.hash);
  if (!code) {
    callbackError = hash.get('type') === 'signup' ? 'Đã xác nhận email. Hãy đăng nhập bằng email và mật khẩu.' : 'Hãy mở lại đăng nhập từ trang tài khoản.';
    return;
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(PKCE_KEY));
    sessionStorage.removeItem(PKCE_KEY);
    if (!saved?.verifier || Date.now() - saved.created > 15 * 60000) throw new Error('Callback thiếu mã xác thực của trình duyệt.');
    const epoch = ++authEpoch;
    const payload = await rawRequest('/auth/v1/token?grant_type=pkce', {
      method: 'POST', body: JSON.stringify({ auth_code: code, code_verifier: saved.verifier }),
    });
    acceptSession(payload, epoch);
  } catch {
    callbackError = 'Không hoàn tất được đăng nhập OAuth. Hãy thử lại từ trang tài khoản.';
  }
}

const OUTBOX = '2tf529:outbox:';
const PAUSE = '2tf529:sync-pause:';
const STATS_CACHE = '2tf529:cloud-stats:';
const HISTORY_CACHE = '2tf529:cloud-history:';
const HISTORY_COLUMNS = 'id::text,attempt_id,exam_id,exam_name,subject_slug,grade,is_practice,score,total,correct,duration_seconds,created_at';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const queryCache = new Map();
const running = new Map();
let syncTimer = 0;
const MAX_RETRIES = 6;
const readJson = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const emitSync = (userId, outcome, attemptId) => {
  if (getUser()?.id === userId) window.dispatchEvent(new CustomEvent('study-sync-change', { detail: { userId, outcome, attemptId } }));
};

function checkedResult(userId, input) {
  const { attemptId, examId, title, subjectSlug, grade, score, totalQuestions, correctCount, durationSeconds, isPractice } = input || {};
  const text = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;
  if (!uuidPattern.test(userId) || !uuidPattern.test(attemptId) || !text(examId, 256) || !text(title, 512) ||
      (subjectSlug != null && !text(subjectSlug, 100)) || (grade != null && !text(String(grade), 48)) ||
      (score !== null && (!Number.isFinite(score) || score < 0 || score > 10)) ||
      !Number.isInteger(totalQuestions) || totalQuestions < 1 || totalQuestions > 10000 ||
      (correctCount !== null && (!Number.isInteger(correctCount) || correctCount < 0 || correctCount > totalQuestions)) ||
      (score === null) !== (correctCount === null) ||
      !Number.isInteger(durationSeconds) || durationSeconds < 0 || durationSeconds > 2678400 ||
      typeof isPractice !== 'boolean') throw new Error('Kết quả có dữ liệu không hợp lệ.');
  return {
    user_id: userId, attempt_id: attemptId, exam_id: examId, exam_name: title, subject_slug: subjectSlug,
    grade, score, total: totalQuestions, correct: correctCount, duration_seconds: durationSeconds, is_practice: isPractice,
  };
}

function outboxKey(uid, attemptId) { return OUTBOX + uid + ':' + attemptId; }
function outbox(uid = getUser()?.id) {
  if (!uid || getUser()?.id !== uid) return [];
  const prefix = OUTBOX + uid + ':';
  return Object.keys(localStorage).filter(key => key.startsWith(prefix)).map(key => readJson(key))
    .filter(item => item?.record?.user_id === uid && uuidPattern.test(item.record.attempt_id) && validIso(item.date))
    .sort((a, b) => a.date.localeCompare(b.date));
}
function saveExamResult(input, ownerId) {
  const record = checkedResult(ownerId, input);
  const key = outboxKey(ownerId, record.attempt_id);
  if (!validIso(input.date)) throw new Error('Thời điểm hoàn thành không hợp lệ.');
  if (!readJson(key)) {
    localStorage.setItem(key, JSON.stringify({ record, date: input.date, tries: 0, due: Date.now(), state: 'pending' }));
  }
  if (getUser()?.id !== ownerId) return 'held';
  emitSync(ownerId, 'queued', record.attempt_id);
  scheduleSync();
  return 'pending';
}
function resultStatus(attemptId) {
  const uid = getUser()?.id;
  return uid ? readJson(outboxKey(uid, attemptId))?.state : undefined;
}
function pendingHistory() {
  return outbox().map(item => ({ ...historyRow(item.record), date: item.date, syncStatus: item.state }));
}

async function sendResult(uid, item) {
  const record = item.record;
  // Plain INSERT also works with a partial unique index and requires no UPDATE grant.
  try {
    await authenticated('/rest/v1/exam_history', uid, {
      method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(record),
    });
  } catch (error) {
    if (error.status !== 409) throw error;
    const query = new URLSearchParams({ user_id: 'eq.' + uid, attempt_id: 'eq.' + record.attempt_id, select: 'exam_id', limit: '1' });
    const rows = await authenticated('/rest/v1/exam_history?' + query, uid);
    if (rows?.[0]?.exam_id !== record.exam_id) throw error;
  }
}
function delayFor(error, tries) {
  const header = error.retryAfter;
  let wait = 0;
  if (header) wait = /^\d+$/.test(header) ? Number(header) * 1000 : Date.parse(header) - Date.now();
  return Math.max(Number.isFinite(wait) ? wait : 0, Math.min(300000, 2000 * 2 ** (tries - 1)) + Math.floor(Math.random() * 700));
}
function scheduleSync(delay = 0) {
  clearTimeout(syncTimer);
  if (!getUser()?.id || navigator.onLine === false) return;
  syncTimer = setTimeout(() => { flushOutbox().catch(() => {}); }, Math.min(delay, 2147483647));
}
async function flushOutbox() {
  const uid = getUser()?.id;
  if (!uid || navigator.onLine === false) return;
  if (running.has(uid)) return running.get(uid);
  const batch = async lock => {
    if (!lock) { scheduleSync(1500); return; }
    const pausedUntil = Number(readJson(PAUSE + uid)) || 0;
    if (pausedUntil > Date.now()) { scheduleSync(pausedUntil - Date.now()); return; }
    for (const item of outbox(uid).filter(item => item.state === 'pending' && item.due <= Date.now()).slice(0, 10)) {
      if (getUser()?.id !== uid || navigator.onLine === false) return;
      const id = item.record.attempt_id, key = outboxKey(uid, id);
      if (!readJson(key)) continue;
      try { await sendResult(uid, item); }
      catch (error) {
        if (getUser()?.id !== uid) return;
        const transient = !error.status || error.status === 408 || error.status === 429 || error.status >= 500;
        const tries = item.tries + 1;
        const due = Date.now() + delayFor(error, tries);
        const pending = transient && tries < MAX_RETRIES;
        localStorage.setItem(key, JSON.stringify({ ...item, tries, due, state: pending ? 'pending' : 'error', retryAt: transient ? due : 0 }));
        emitSync(uid, pending ? 'waiting' : 'error', id);
        // Do not send the remainder of the queue during an outage or a rate limit.
        if (transient) {
          localStorage.setItem(PAUSE + uid, String(due));
          scheduleSync(Math.max(0, due - Date.now()));
          return;
        }
        continue;
      }
      localStorage.removeItem(key);
      invalidateProgress(uid);
      emitSync(uid, 'synced', id);
    }
    const next = outbox(uid).filter(item => item.state === 'pending').reduce((min, item) => Math.min(min, item.due), Infinity);
    if (getUser()?.id === uid && Number.isFinite(next)) scheduleSync(Math.max(0, next - Date.now()));
  };
  const promise = navigator.locks
    ? navigator.locks.request(OUTBOX + uid, { ifAvailable: true }, batch)
    : batch(true);
  running.set(uid, promise);
  try { return await promise; }
  finally { if (running.get(uid) === promise) running.delete(uid); }
}
function retrySync(attemptId = null) {
  const uid = getUser()?.id;
  for (const item of outbox(uid)) {
    if (item.state !== 'error' || (attemptId && attemptId !== item.record.attempt_id)) continue;
    // Honor Retry-After even when the learner requests a manual retry.
    localStorage.setItem(outboxKey(uid, item.record.attempt_id), JSON.stringify({
      ...item, tries: 0, due: Math.max(Date.now(), item.retryAt || 0), state: 'pending',
    }));
  }
  emitSync(uid, 'queued', attemptId);
  scheduleSync();
}

function historyRow(row) {
  const numeric = value => value == null || !Number.isFinite(Number(value)) ? null : Number(value);
  return {
    id: row.id, attemptId: row.attempt_id, examId: row.exam_id, title: row.exam_name, subjectSlug: row.subject_slug,
    grade: row.grade, isPractice: row.is_practice, score: numeric(row.score), totalQuestions: numeric(row.total),
    correctCount: numeric(row.correct), durationSeconds: numeric(row.duration_seconds), date: row.created_at,
    syncStatus: 'synced', verification: 'practice-unverified',
  };
}

function cachedRequest(uid, key, ttl, persistentKey, load) {
  const name = uid + ':' + key;
  const cached = queryCache.get(name) || (persistentKey && readJson(persistentKey));
  if (cached?.promise) return cached.promise;
  if (cached?.expires > Date.now()) return Promise.resolve(cached.value);
  if (queryCache.size >= 28) queryCache.delete(queryCache.keys().next().value);
  const entry = {};
  entry.promise = load().then(value => {
    if (getUser()?.id !== uid) throw requestError('Tài khoản đã thay đổi.', 401);
    if (queryCache.get(name) === entry) {
      const ready = { value, expires: Date.now() + ttl };
      queryCache.set(name, ready);
      if (persistentKey) try { localStorage.setItem(persistentKey, JSON.stringify(ready)); } catch {}
    }
    return value;
  }).finally(() => { if (queryCache.get(name) === entry) queryCache.delete(name); });
  queryCache.set(name, entry);
  return entry.promise;
}
function invalidateLeaderboard(uid) {
  for (const key of queryCache.keys()) if (key.startsWith(uid + ':leaderboard:')) queryCache.delete(key);
}
function invalidateProgress(uid) {
  for (const key of queryCache.keys()) if (key.startsWith(uid + ':')) queryCache.delete(key);
  for (const prefix of [STATS_CACHE, HISTORY_CACHE]) {
    const key = prefix + uid, previous = readJson(key);
    if (previous) try { localStorage.setItem(key, JSON.stringify({ ...previous, expires: 0 })); } catch {}
  }
}
const cachedStats = () => { const uid = getUser()?.id; return uid ? readJson(STATS_CACHE + uid)?.value ?? null : null; };
const cachedHistory = () => { const uid = getUser()?.id; return uid ? readJson(HISTORY_CACHE + uid)?.value ?? null : null; };
const validCursorId = id => /^\d+$/.test(String(id)) || uuidPattern.test(id);
const validIso = date => typeof date === 'string' && /^[\dTZ:+.\-]+$/.test(date) && Number.isFinite(Date.parse(date));

async function fetchCloudHistory({ limit = 25, after = null, from = null, to = null } = {}) {
  const uid = getUser()?.id;
  if (!uid) return { items: [], next: null };
  const size = Math.max(1, Math.min(100, Math.trunc(Number(limit) || 25)));
  const query = new URLSearchParams({ user_id: 'eq.' + uid, order: 'created_at.desc,id.desc', limit: String(size + 1), select: HISTORY_COLUMNS });
  if (after) {
    if (!validIso(after.date) || !validCursorId(after.id)) throw new Error('Mốc phân trang lịch sử không hợp lệ.');
    query.set('or', `(created_at.lt.${after.date},and(created_at.eq.${after.date},id.lt.${after.id}))`);
  }
  if (from && validIso(from)) query.append('created_at', 'gte.' + from);
  if (to && validIso(to)) query.append('created_at', 'lt.' + to);
  const persist = !after && !from && !to && size === 25 ? HISTORY_CACHE + uid : null;
  return cachedRequest(uid, 'history:' + query, 30000, persist, async () => {
    const rows = await authenticated('/rest/v1/exam_history?' + query, uid);
    const items = rows.slice(0, size).map(historyRow);
    const last = items.at(-1);
    return { items, next: rows.length > size && last ? { date: last.date, id: last.id } : null };
  });
}

async function fetchUserStats() {
  const uid = getUser()?.id;
  if (!uid) return null;
  return cachedRequest(uid, 'stats', 45000, STATS_CACHE + uid, async () => {
    const rows = await authenticated('/rest/v1/rpc/get_my_user_stats', uid, { method: 'POST', body: '{}' });
    return Array.isArray(rows) ? rows[0] || null : null;
  });
}
async function fetchGlobalLeaderboard(limit = 10) {
  const uid = getUser()?.id;
  if (!uid) return [];
  const limitCount = Math.max(1, Math.min(20, Math.trunc(Number(limit) || 10)));
  return cachedRequest(uid, 'leaderboard:' + limitCount, 120000, null, async () => {
    const rows = await authenticated('/rest/v1/rpc/get_global_leaderboard', uid, {
      method: 'POST', body: JSON.stringify({ limit_count: limitCount }),
    });
    return Array.isArray(rows) ? rows : [];
  });
}

function updateAuthUI() {
  const user = getUser();
  const loginBtn = document.getElementById('auth-login-btn');
  const logoutBtn = document.getElementById('auth-logout-btn');
  const userInfo = document.getElementById('auth-user-info');
  const userName = document.getElementById('auth-user-name');
  const userAvatar = document.getElementById('auth-user-avatar');

  if (user) {
    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = '';
    if (userInfo) userInfo.style.display = '';
    if (userName) userName.textContent = user.user_metadata?.full_name || user.email || 'Người dùng';
    if (userAvatar) {
      const avatar = user.user_metadata?.avatar_url;
      if (avatar) userAvatar.src = avatar; else userAvatar.removeAttribute('src');
      userAvatar.style.display = avatar ? '' : 'none';
    }
  } else {
    if (loginBtn) loginBtn.style.display = '';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (userInfo) userInfo.style.display = 'none';
  }
}


let initPromise;
let observedUser = getUser()?.id;
function initSupabase() {
  return initPromise ||= (async () => {
    await handleAuthCallback();
    await refreshSessionIfNeeded().catch(() => null);
    updateAuthUI();
    scheduleSync();
  })();
}
window.addEventListener('online', () => scheduleSync());
window.addEventListener('storage', event => {
  const uid = getUser()?.id;
  if (event.key === SESSION_KEY || event.key === null) {
    if (uid !== observedUser) { ++authEpoch; authChanged(); }
  } else if (uid && (event.key === STATS_CACHE + uid || event.key === HISTORY_CACHE + uid) && !(readJson(event.key)?.expires > Date.now())) {
    for (const key of queryCache.keys()) if (key.startsWith(uid + ':')) queryCache.delete(key);
  } else if (uid && event.key.startsWith(OUTBOX + uid + ':')) {
    emitSync(uid, event.newValue === null ? 'synced' : 'queue-updated', event.key.split(':').at(-1));
    if (event.newValue) scheduleSync();
  }
  observedUser = uid;
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') scheduleSync();
});

window.supabase = {
  getUser, getSession, loginWithOAuth, logout, saveExamResult, fetchCloudHistory, cachedHistory, cachedStats,
  pendingHistory, resultStatus, retrySync, flushOutbox, fetchUserStats, fetchGlobalLeaderboard,
  signUpWithPassword, signInWithPassword, updateProfile, uploadProfileImage, updateAuthUI, initSupabase,
  getCallbackMessage: () => callbackError,
};
initSupabase();
})();
