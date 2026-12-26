import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const DEFAULT_OWNER_LOGIN = (process.env.OWNER_LOGIN || 'nullname385').trim().toLowerCase();
const DEFAULT_ADMIN_LOGIN = (process.env.ADMIN_LOGIN || 'admin0127').trim().toLowerCase();
const OWNER_EMAIL = 'botguest656@gmail.com';
const MAX_ADMINS = 2;

const OFFICER_RANKS = [
  'Leytenant',
  'Katta leytenant',
  'Kapitan',
  'Mayor',
  'Podpolkovnik',
  'Polkovnik',
  'General-mayor',
];

function isOfficerRank(rank: string | undefined): boolean {
  if (!rank) return false;
  const norm = rank.trim().toLowerCase();
  return OFFICER_RANKS.some((r) => r.toLowerCase() === norm);
}

interface StoredAccount {
  login: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: 'OWNER' | 'ADMIN' | 'USER';
  fullName: string;
  rank: string;
  unit: string;
  position: string;
  addedBy: string;
  createdAt: string;
}

interface StoredRequest {
  id: string;
  fullName: string;
  email: string;
  militaryUnit: string;
  militaryRank: string;
  position: string;
  requestType: 'USER' | 'ADMIN';
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface AuthStoreData {
  accounts: Record<string, StoredAccount>;
  requests: StoredRequest[];
  claimed: boolean;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'auth-store.json');

// Session signing secret: reads from process.env or generates ephemeral CSPRNG secret
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24h
const revokedTokens = new Set<string>();

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  if (!password || !salt || !storedHash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const target = Buffer.from(storedHash, 'hex');
  if (candidate.length !== target.length) return false;
  return crypto.timingSafeEqual(candidate, target);
}

function createSignedToken(payload: { login: string; role: string }): string {
  const data = {
    login: payload.login,
    role: payload.role,
    exp: Date.now() + TOKEN_TTL_MS,
    jti: crypto.randomBytes(10).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedToken(token: string): { login: string; role: string; exp: number } | null {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.login !== 'string' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function loadStore(): AuthStoreData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as AuthStoreData;
      if (parsed && typeof parsed.accounts === 'object' && Array.isArray(parsed.requests)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to clean store
  }
  return { accounts: {}, requests: [], claimed: false };
}

function saveStore(data: AuthStoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), { mode: 0o600 });
  } catch (err) {
    console.error('Failed to persist auth store:', err);
  }
}

const store: AuthStoreData = loadStore();

// Env-configured credentials always take precedence over claimed bootstrap hashes
function applyEnvAccounts(): void {
  const envOwnerLogin = process.env.OWNER_LOGIN?.trim().toLowerCase();
  const envOwnerPassword = process.env.OWNER_PASSWORD;
  if (envOwnerLogin && envOwnerPassword) {
    const { hash, salt } = hashPassword(envOwnerPassword);
    store.accounts[envOwnerLogin] = {
      login: envOwnerLogin,
      email: OWNER_EMAIL,
      passwordHash: hash,
      salt,
      role: 'OWNER',
      fullName: 'Platforma Egasi',
      rank: 'Polkovnik',
      unit: '00000-sonli harbiy qism',
      position: 'Platforma egasi',
      addedBy: 'env',
      createdAt: new Date().toISOString(),
    };
    store.claimed = true;
  }

  const envAdminLogin = process.env.ADMIN_LOGIN?.trim().toLowerCase();
  const envAdminPassword = process.env.ADMIN_PASSWORD;
  if (envAdminLogin && envAdminPassword) {
    const { hash, salt } = hashPassword(envAdminPassword);
    store.accounts[envAdminLogin] = {
      login: envAdminLogin,
      email: `${envAdminLogin}@qalqon.local`,
      passwordHash: hash,
      salt,
      role: 'ADMIN',
      fullName: 'Boshqaruv Ofitseri',
      rank: 'Mayor',
      unit: '00000-sonli harbiy qism',
      position: 'Boshqaruv bo‘limi boshlig‘i',
      addedBy: envOwnerLogin || DEFAULT_OWNER_LOGIN,
      createdAt: new Date().toISOString(),
    };
  }
}

applyEnvAccounts();

function publicAccount(acc: StoredAccount) {
  return {
    login: acc.login,
    email: acc.email,
    role: acc.role,
    fullName: acc.fullName,
    rank: acc.rank,
    unit: acc.unit,
    position: acc.position,
    addedBy: acc.addedBy,
    createdAt: acc.createdAt,
  };
}

function countAdmins(): number {
  return Object.values(store.accounts).filter((a) => a.role === 'ADMIN').length;
}

function hasOwnerAccount(): boolean {
  return Object.values(store.accounts).some((a) => a.role === 'OWNER');
}

// Simple in-memory rate limiter for auth endpoints
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, max = 15, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}

interface AuthedRequest extends Request {
  authUser?: StoredAccount;
  authToken?: string;
}

function hasOwn(obj: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

const LOGIN_RE = /^[a-z0-9._@-]{2,64}$/;
function isValidLogin(login: string): boolean {
  return LOGIN_RE.test(login) && login !== '__proto__' && login !== 'constructor' && login !== 'prototype';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120;
}

const MAX_PASSWORD_LEN = 200;

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const payload = verifySignedToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Avtorizatsiya talab qilinadi.' });
    return;
  }
  if (!hasOwn(store.accounts, payload.login)) {
    res.status(401).json({ error: 'Hisob topilmadi.' });
    return;
  }
  const acc = store.accounts[payload.login];
  if (!acc) {
    res.status(401).json({ error: 'Hisob topilmadi.' });
    return;
  }
  req.authUser = acc;
  req.authToken = token;
  next();
}

function requireRole(roles: Array<'OWNER' | 'ADMIN'>) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser || !roles.includes(req.authUser.role as 'OWNER' | 'ADMIN')) {
      res.status(403).json({ error: 'Bu amal uchun ruxsat yetarli emas.' });
      return;
    }
    next();
  };
}

function sanitizeStr(val: unknown, maxLen = 140): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/auth/status', (_req, res) => {
    res.json({
      needsSetup: !hasOwnerAccount(),
      ownerLoginHint: DEFAULT_OWNER_LOGIN,
      adminLoginHint: DEFAULT_ADMIN_LOGIN,
      ownerEmail: OWNER_EMAIL,
      adminCount: countAdmins(),
      maxAdmins: MAX_ADMINS,
    });
  });

  // One-time atomic first-run setup (locks immediately once an Owner exists or env secrets are set)
  app.post('/api/auth/setup', (req, res) => {
    const ipKey = req.ip || 'local';
    if (!checkRateLimit(`setup:${ipKey}`, 10, 60_000)) {
      res.status(429).json({ error: 'Juda koʻp urinishlar. 1 daqiqadan soʻng qayta urinib koʻring.' });
      return;
    }
    if (hasOwnerAccount()) {
      res.status(409).json({ error: 'Tizim allaqachon faollashtirilgan. Login va parol bilan kiring.' });
      return;
    }
    const ownerLogin = sanitizeStr(req.body?.ownerLogin || DEFAULT_OWNER_LOGIN, 64).toLowerCase();
    const ownerPassword = typeof req.body?.ownerPassword === 'string' ? req.body.ownerPassword : '';
    const adminLogin = sanitizeStr(req.body?.adminLogin || DEFAULT_ADMIN_LOGIN, 64).toLowerCase();
    const adminPassword = typeof req.body?.adminPassword === 'string' ? req.body.adminPassword : '';
    const adminRank = sanitizeStr(req.body?.adminRank || 'Mayor', 40);
    const adminUnit = sanitizeStr(req.body?.adminUnit || '00000-sonli harbiy qism', 80);
    const adminPosition = sanitizeStr(req.body?.adminPosition || 'Boshqaruv boʻlimi boshligʻi', 80);

    if (!isValidLogin(ownerLogin) || !ownerPassword || ownerPassword.length > MAX_PASSWORD_LEN) {
      res.status(400).json({ error: 'Toʻgʻri login va parolni kiriting.' });
      return;
    }
    if (adminPassword && (!isValidLogin(adminLogin) || adminPassword.length > MAX_PASSWORD_LEN)) {
      res.status(400).json({ error: 'Toʻgʻri admin loginini va parolini kiriting.' });
      return;
    }
    if (adminPassword && !isOfficerRank(adminRank)) {
      res.status(400).json({ error: 'Admin unvoni kamida kichik ofitser (Leytenant) boʻlishi shart.' });
      return;
    }

    const ownerCrypt = hashPassword(ownerPassword);
    const ownerAccount: StoredAccount = {
      login: ownerLogin,
      email: OWNER_EMAIL,
      passwordHash: ownerCrypt.hash,
      salt: ownerCrypt.salt,
      role: 'OWNER',
      fullName: 'Platforma Egasi',
      rank: 'Polkovnik',
      unit: '00000-sonli harbiy qism',
      position: 'Platforma egasi',
      addedBy: 'setup',
      createdAt: new Date().toISOString(),
    };
    store.accounts[ownerLogin] = ownerAccount;

    if (adminPassword && adminLogin !== ownerLogin) {
      const adminCrypt = hashPassword(adminPassword);
      store.accounts[adminLogin] = {
        login: adminLogin,
        email: `${adminLogin}@qalqon.local`,
        passwordHash: adminCrypt.hash,
        salt: adminCrypt.salt,
        role: 'ADMIN',
        fullName: 'Boshqaruv Ofitseri',
        rank: adminRank,
        unit: adminUnit,
        position: adminPosition,
        addedBy: ownerLogin,
        createdAt: new Date().toISOString(),
      };
    }

    store.claimed = true;
    saveStore(store);

    const token = createSignedToken({ login: ownerLogin, role: 'OWNER' });
    res.status(201).json({
      token,
      user: publicAccount(ownerAccount),
      needsSetup: false,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const ipKey = req.ip || 'local';
    if (!checkRateLimit(`login:${ipKey}`, 20, 60_000)) {
      res.status(429).json({ error: 'Juda ko‘p urinishlar. 1 daqiqadan so‘ng qayta urinib ko‘ring.' });
      return;
    }
    const rawLogin = sanitizeStr(req.body?.login, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!rawLogin || !password || password.length > MAX_PASSWORD_LEN || !isValidLogin(rawLogin)) {
      res.status(400).json({ error: 'Login va parolni kiriting.' });
      return;
    }

    // Match either by exact login username OR by email
    const acc = hasOwn(store.accounts, rawLogin)
      ? store.accounts[rawLogin]
      : Object.values(store.accounts).find((a) => a.email.toLowerCase() === rawLogin);

    if (!acc || !verifyPassword(password, acc.salt, acc.passwordHash)) {
      res.status(401).json({ error: 'Login yoki parol notoʻgʻri.' });
      return;
    }

    const token = createSignedToken({ login: acc.login, role: acc.role });
    res.json({ token, user: publicAccount(acc) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: publicAccount(req.authUser!) });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    if (req.authToken) revokedTokens.add(req.authToken);
    res.json({ ok: true });
  });

  // Public rate-limited military access request endpoint
  app.post('/api/auth/requests', (req, res) => {
    const ipKey = req.ip || 'local';
    if (!checkRateLimit(`req:${ipKey}`, 10, 60_000)) {
      res.status(429).json({ error: 'Juda ko‘p so‘rov yuborildi. Biroz kuting.' });
      return;
    }
    const fullName = sanitizeStr(req.body?.fullName, 120);
    const email = sanitizeStr(req.body?.email, 120).toLowerCase();
    const militaryUnit = sanitizeStr(req.body?.militaryUnit, 100);
    const militaryRank = sanitizeStr(req.body?.militaryRank, 60);
    const position = sanitizeStr(req.body?.position, 100);
    const requestType = req.body?.requestType === 'ADMIN' ? 'ADMIN' : 'USER';
    const message = sanitizeStr(req.body?.message, 400);

    if (fullName.length < 3 || !isValidEmail(email) || !militaryUnit || !militaryRank || !position) {
      res.status(400).json({ error: 'Barcha majburiy maydonlarni toʻgʻri toʻldiring.' });
      return;
    }
    if (requestType === 'ADMIN' && !isOfficerRank(militaryRank)) {
      res.status(400).json({ error: 'Adminlikka faqat kamida kichik ofitser (Leytenant) unvonidagilar soʻrov yubora oladi.' });
      return;
    }

    const record: StoredRequest = {
      id: `req_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      fullName,
      email,
      militaryUnit,
      militaryRank,
      position,
      requestType,
      message,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.requests.unshift(record);
    store.requests = store.requests.slice(0, 200);
    saveStore(store);
    res.status(201).json({ request: record });
  });

  // Owner-only roster & request management
  app.get('/api/auth/roster', requireAuth, requireRole(['OWNER', 'ADMIN']), (_req, res) => {
    const all = Object.values(store.accounts).map(publicAccount);
    res.json({
      admins: all.filter((a) => a.role === 'ADMIN'),
      users: all.filter((a) => a.role === 'USER'),
      owner: all.find((a) => a.role === 'OWNER') || null,
      requests: store.requests,
    });
  });

  app.post('/api/auth/admins', requireAuth, requireRole(['OWNER']), (req: AuthedRequest, res) => {
    if (countAdmins() >= MAX_ADMINS) {
      res.status(400).json({ error: `Maksimal adminlar soni (${MAX_ADMINS}) ga yetgan.` });
      return;
    }
    const login = sanitizeStr(req.body?.login || req.body?.email, 100).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const fullName = sanitizeStr(req.body?.fullName || req.body?.name || 'Admin Ofitser', 120);
    const rank = sanitizeStr(req.body?.rank, 60);
    const unit = sanitizeStr(req.body?.unit || '00000-sonli harbiy qism', 100);
    const position = sanitizeStr(req.body?.position || 'Ofitser', 100);

    if (!isValidLogin(login)) {
      res.status(400).json({ error: 'Toʻgʻri loginni kiriting.' });
      return;
    }
    if (hasOwn(store.accounts, login)) {
      res.status(409).json({ error: 'Bu login bilan hisob allaqachon mavjud.' });
      return;
    }
    if (!isOfficerRank(rank)) {
      res.status(400).json({ error: 'Admin unvoni kamida kichik ofitser (Leytenant) boʻlishi shart.' });
      return;
    }
    if (!password || password.length > MAX_PASSWORD_LEN) {
      res.status(400).json({ error: 'Parolni kiriting.' });
      return;
    }
    const { hash, salt } = hashPassword(password);
    const acc: StoredAccount = {
      login,
      email: login.includes('@') ? login : `${login}@qalqon.local`,
      passwordHash: hash,
      salt,
      role: 'ADMIN',
      fullName,
      rank,
      unit,
      position,
      addedBy: req.authUser!.login,
      createdAt: new Date().toISOString(),
    };
    store.accounts[login] = acc;
    saveStore(store);
    res.status(201).json({ admin: publicAccount(acc) });
  });

  app.delete('/api/auth/admins/:login', requireAuth, requireRole(['OWNER']), (req, res) => {
    const login = sanitizeStr(req.params.login, 100).toLowerCase();
    if (!isValidLogin(login) || !hasOwn(store.accounts, login)) {
      res.status(404).json({ error: 'Admin topilmadi.' });
      return;
    }
    const target = store.accounts[login];
    if (!target || target.role !== 'ADMIN') {
      res.status(404).json({ error: 'Admin topilmadi.' });
      return;
    }
    delete store.accounts[login];
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/auth/users', requireAuth, requireRole(['OWNER']), (req: AuthedRequest, res) => {
    const login = sanitizeStr(req.body?.login || req.body?.email, 100).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const fullName = sanitizeStr(req.body?.fullName || req.body?.name || 'Xizmatchi', 120);
    const rank = sanitizeStr(req.body?.rank || 'Oddiy askar', 60);
    const unit = sanitizeStr(req.body?.unit, 100);
    const position = sanitizeStr(req.body?.position, 100);

    if (!isValidLogin(login) || !password || password.length > MAX_PASSWORD_LEN) {
      res.status(400).json({ error: 'Toʻgʻri login va parolni kiriting.' });
      return;
    }
    if (hasOwn(store.accounts, login)) {
      res.status(409).json({ error: 'Bu login bilan hisob allaqachon mavjud.' });
      return;
    }
    const { hash, salt } = hashPassword(password);
    const acc: StoredAccount = {
      login,
      email: login.includes('@') ? login : `${login}@qalqon.local`,
      passwordHash: hash,
      salt,
      role: 'USER',
      fullName,
      rank,
      unit,
      position,
      addedBy: req.authUser!.login,
      createdAt: new Date().toISOString(),
    };
    store.accounts[login] = acc;
    saveStore(store);
    res.status(201).json({ user: publicAccount(acc) });
  });

  app.delete('/api/auth/users/:login', requireAuth, requireRole(['OWNER']), (req, res) => {
    const login = sanitizeStr(req.params.login, 100).toLowerCase();
    if (!isValidLogin(login) || !hasOwn(store.accounts, login)) {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
      return;
    }
    const target = store.accounts[login];
    if (!target || target.role !== 'USER') {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
      return;
    }
    delete store.accounts[login];
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/auth/requests/:id', requireAuth, requireRole(['OWNER']), (req, res) => {
    const id = sanitizeStr(req.params.id, 100);
    const rawStatus = req.body?.status;
    if (rawStatus !== 'approved' && rawStatus !== 'rejected') {
      res.status(400).json({ error: 'Notoʻgʻri qaror qiymati.' });
      return;
    }
    const found = store.requests.find((r) => r.id === id);
    if (!found) {
      res.status(404).json({ error: 'Soʻrov topilmadi.' });
      return;
    }
    found.status = rawStatus;
    saveStore(store);
    res.json({ request: found });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QALQON server running on http://localhost:${PORT}`);
  });
}

void startServer();
