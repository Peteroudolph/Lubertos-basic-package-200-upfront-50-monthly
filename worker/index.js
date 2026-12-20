import { CATALOG, PICKUP_HOURS } from './catalog.js';

const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const ORDER_STATUSES = ['new', 'preparing', 'ready', 'done', 'cancelled'];
const STAFF_COOKIE = 'lubertos_staff';
const STAFF_SESSION_SECONDS = 12 * 60 * 60;
const REQUEST_ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;
const STAFF_PAGE_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
const DEFAULT_ALLOWED_ORIGINS = ['https://www.lubertosbakery.com', 'https://lubertosbakery.com'];
const DEFAULT_CANONICAL_ORIGIN = 'https://www.lubertosbakery.com';
const CANONICAL_HOST_ALIASES = ['www.lubertosbakery.com', 'lubertosbakery.com'];
const HSTS_HEADER = 'max-age=31536000; includeSubDomains';
const DEFAULT_SHARE_IMAGE = '/share/lubertos-share.jpg';
const DEFAULT_SHARE_IMAGE_ALT = 'Luberto’s Bakery & Deli in Pipersville, PA';
const SEO_TITLE_MAX = 60;
const SEO_DESCRIPTION_MAX = 160;
const SEO_SHARE_IMAGE_MAX = 500;
const SEO_PAGES = [
  {
    key: 'home',
    name: 'Home',
    group: 'Main website',
    path: '/',
    title: 'Luberto’s Bakery & Deli | Pipersville, PA',
    description: 'Fresh bread, pizza, hoagies, pasta and catering at Luberto’s Bakery & Deli in Pipersville, PA. See hours, menu and online pickup ordering.'
  },
  {
    key: 'privacy',
    name: 'Privacy Policy',
    group: 'Main website',
    path: '/privacy',
    title: 'Privacy Policy | Luberto’s Bakery & Deli',
    description: 'Read how Luberto’s Bakery & Deli in Pipersville, PA handles information collected through its website, pickup orders and catering requests.'
  },
  {
    key: 'terms',
    name: 'Terms of Service',
    group: 'Main website',
    path: '/terms',
    title: 'Terms of Service | Luberto’s Bakery & Deli',
    description: 'Read the terms for using the Luberto’s Bakery & Deli website, including pickup orders, catering requests, website content and limitations.'
  },
  {
    key: 'four-home',
    name: 'Home',
    group: 'Starter 4-page website',
    path: '/four-page/',
    title: 'Luberto’s Bakery & Deli | Bakery, Deli & Catering',
    description: 'Family-run bakery, deli and Italian kitchen in Pipersville, PA. See fresh bread, prepared foods and catering, then request a quote.'
  },
  {
    key: 'four-about',
    name: 'About',
    group: 'Starter 4-page website',
    path: '/four-page/about',
    title: 'About Luberto’s Bakery & Deli | Pipersville, PA',
    description: 'Meet Luberto’s Bakery & Deli, a family-run bakery, deli and Italian kitchen on Durham Road in Pipersville, Pennsylvania.'
  },
  {
    key: 'four-services',
    name: 'Services',
    group: 'Starter 4-page website',
    path: '/four-page/services',
    title: 'Bakery, Deli & Catering Services | Luberto’s',
    description: 'Fresh bakery, deli favorites, prepared foods, custom cakes, catering and Italian market items from Luberto’s in Pipersville, PA.'
  },
  {
    key: 'four-contact',
    name: 'Contact',
    group: 'Starter 4-page website',
    path: '/four-page/contact',
    title: 'Contact & Hours | Luberto’s Bakery & Deli',
    description: 'Find Luberto’s Bakery & Deli phone, email, address and weekly hours in Pipersville, PA. Send a message for pickup orders or catering.'
  },
  {
    key: 'four-privacy',
    name: 'Privacy Policy',
    group: 'Starter 4-page website',
    path: '/four-page/privacy',
    title: 'Privacy Policy | Luberto’s Bakery & Deli, Pipersville',
    description: 'Privacy Policy for the Luberto’s Bakery & Deli starter website in Pipersville, PA. Learn what information the site collects and how it is used.'
  },
  {
    key: 'four-terms',
    name: 'Terms of Service',
    group: 'Starter 4-page website',
    path: '/four-page/terms',
    title: 'Terms of Service | Luberto’s Bakery & Deli, Pipersville',
    description: 'Terms of Service for the Luberto’s Bakery & Deli starter website in Pipersville, PA, covering site use, orders, catering requests and content.'
  }
].map((page) => ({ ...page, shareImage: DEFAULT_SHARE_IMAGE }));
const SEO_PAGE_BY_KEY = new Map(SEO_PAGES.map((page) => [page.key, page]));
const SEO_PAGE_BY_PATH = new Map(SEO_PAGES.map((page) => [page.path, page]));
const CLEAN_URL_ALIASES = new Map([
  ['/index.html', '/'],
  ['/privacy.html', '/privacy'],
  ['/privacy/', '/privacy'],
  ['/terms.html', '/terms'],
  ['/terms/', '/terms'],
  ['/404.html', '/404'],
  ['/four-page', '/four-page/'],
  ['/four-page/index.html', '/four-page/'],
  ['/four-page/about.html', '/four-page/about'],
  ['/four-page/about/', '/four-page/about'],
  ['/four-page/services.html', '/four-page/services'],
  ['/four-page/services/', '/four-page/services'],
  ['/four-page/contact.html', '/four-page/contact'],
  ['/four-page/contact/', '/four-page/contact'],
  ['/four-page/privacy.html', '/four-page/privacy'],
  ['/four-page/privacy/', '/four-page/privacy'],
  ['/four-page/terms.html', '/four-page/terms'],
  ['/four-page/terms/', '/four-page/terms'],
  ['/staff/orders.html', '/staff/orders'],
  ['/staff/orders/', '/staff/orders']
]);
const STAFF_LOGIN_LIMIT = 8;
const STAFF_LOGIN_WINDOW_MS = 15 * 60 * 1000;
const ORDER_REQUEST_LIMIT = 20;
const ORDER_REQUEST_WINDOW_MS = 10 * 60 * 1000;
const API_BURST_LIMIT = 180;
const API_BURST_WINDOW_MS = 60 * 1000;
const MAX_ORDER_BODY_BYTES = 30000;
const MAX_LOGIN_BODY_BYTES = 2048;
const MAX_STATUS_BODY_BYTES = 1024;
const textEncoder = new TextEncoder();
const rateLimitMemory = new Map();

const easternFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });

const pad2 = (value) => String(value).padStart(2, '0');
const cleanEnv = (value) => (typeof value === 'string' ? value.trim() : '');

function getEasternNow(date = new Date()) {
  const parts = {};
  for (const part of easternFormatter.formatToParts(date)) {
    if (part.type !== 'literal') parts[part.type] = part.value;
  }
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  return {
    weekday: WEEKDAY_INDEX[parts.weekday],
    minutes: hour * 60 + Number(parts.minute),
    dateStr: `${parts.year}-${parts.month}-${parts.day}`
  };
}

function parseDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

function dateToStr(date) {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

function addDays(dateStr, days) {
  const date = parseDate(dateStr);
  date.setUTCDate(date.getUTCDate() + days);
  return dateToStr(date);
}

function formatMinutes(minutes) {
  const hour24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${pad2(mins)} ${suffix}`;
}

function formatDateLong(dateStr) {
  return parseDate(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });
}

function formatDateShort(dateStr) {
  return parseDate(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

function getPickupSlots(dateStr, now) {
  if (!dateStr || dateStr < now.dateStr) return [];
  const weekday = parseDate(dateStr).getUTCDay();
  const hours = PICKUP_HOURS[weekday];
  if (!hours) return [];
  const slots = [];
  const earliest = dateStr === now.dateStr ? now.minutes + 30 : -1;
  for (let minutes = hours.open; minutes <= hours.close - 30; minutes += 30) {
    if (minutes >= earliest) slots.push(minutes);
  }
  return slots;
}

function cleanText(value, max) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function isJsonContentType(request) {
  return /^application\/json(?:\s*;|$)/i.test(String(request.headers.get('Content-Type') || '').trim());
}

async function readJsonBody(request, maxBytes) {
  const declared = Number(request.headers.get('Content-Length') || 0);
  if (Number.isFinite(declared) && declared > maxBytes) return { error: 'too_large' };
  let buffer;
  try {
    if (request.body && typeof request.body.getReader === 'function') {
      const reader = request.body.getReader();
      const chunks = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          try {
            await reader.cancel();
          } catch {
            /* The request is already rejected. */
          }
          return { error: 'too_large' };
        }
        chunks.push(value);
      }
      buffer = new Uint8Array(total);
      let offset = 0;
      for (const chunk of chunks) {
        buffer.set(chunk, offset);
        offset += chunk.byteLength;
      }
    } else {
      const raw = await request.arrayBuffer();
      if (raw.byteLength > maxBytes) return { error: 'too_large' };
      buffer = new Uint8Array(raw);
    }
  } catch {
    return { error: 'invalid' };
  }
  if (!buffer || buffer.byteLength === 0) return { error: 'invalid' };
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return { error: 'invalid' };
  }
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return { error: 'invalid' };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { error: 'invalid' };
  return { value };
}

function parseOrigin(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    return new URL(value.trim()).origin;
  } catch {
    return '';
  }
}

function getRequestOrigin(request) {
  try {
    return new URL(request.url).origin;
  } catch {
    return '';
  }
}

function getAllowedOrigins(env) {
  const origins = new Set(DEFAULT_ALLOWED_ORIGINS);
  for (const value of cleanEnv(env && env.ALLOWED_ORIGINS).split(',')) {
    const origin = parseOrigin(value);
    if (origin) origins.add(origin);
  }
  return origins;
}

function checkOrigin(request, env) {
  const raw = request.headers.get('Origin');
  if (!raw) return { ok: true, origin: '' };
  const origin = parseOrigin(raw);
  if (!origin) return { ok: false, origin: '' };
  if (origin === getRequestOrigin(request)) return { ok: true, origin };
  if (getAllowedOrigins(env).has(origin)) return { ok: true, origin };
  return { ok: false, origin };
}

function isSameOrigin(request, env) {
  return checkOrigin(request, env).ok;
}

function withApiHeaders(response, originCheck, url) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'no-store');
  if (url && url.protocol === 'https:') headers.set('Strict-Transport-Security', HSTS_HEADER);
  if (originCheck && originCheck.origin) {
    headers.set('Access-Control-Allow-Origin', originCheck.origin);
    headers.set('Vary', 'Origin');
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function withSecurityHeaders(response, url) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  if (url.protocol === 'https:') headers.set('Strict-Transport-Security', HSTS_HEADER);
  const contentType = headers.get('Content-Type') || '';
  if (/text\/html/i.test(contentType) && !headers.has('Content-Security-Policy')) {
    // Upgrade any accidental http subresource to https in supporting browsers.
    headers.set('Content-Security-Policy', 'upgrade-insecure-requests');
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/* --------------------------------------------------------------------------
   HTTPS, canonical URLs, clean paths and basic SEO
   -------------------------------------------------------------------------- */
function isLocalHostname(hostname) {
  const host = String(hostname || '').toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]' || host.endsWith('.localhost');
}

function getCanonicalOrigin(env) {
  const raw = cleanEnv(env && env.CANONICAL_ORIGIN) || DEFAULT_CANONICAL_ORIGIN;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return DEFAULT_CANONICAL_ORIGIN;
    return parsed.origin;
  } catch {
    return DEFAULT_CANONICAL_ORIGIN;
  }
}

function getCanonicalHosts(env) {
  const hosts = new Set(CANONICAL_HOST_ALIASES);
  const canonicalHost = new URL(getCanonicalOrigin(env)).hostname.toLowerCase();
  hosts.add(canonicalHost);
  hosts.add(canonicalHost.startsWith('www.') ? canonicalHost.slice(4) : `www.${canonicalHost}`);
  return hosts;
}

function getHttpsOrCanonicalRedirect(url, env) {
  const hostname = url.hostname.toLowerCase();
  const cleanPath = CLEAN_URL_ALIASES.get(url.pathname) || '';
  if (isLocalHostname(hostname)) {
    if (!cleanPath) return null;
    const localTarget = new URL(url.toString());
    localTarget.pathname = cleanPath;
    return localTarget.toString();
  }

  if (getCanonicalHosts(env).has(hostname)) {
    const canonical = new URL(getCanonicalOrigin(env));
    const onCanonicalHttps = url.protocol === 'https:' && url.host.toLowerCase() === canonical.host.toLowerCase();
    if (onCanonicalHttps && !cleanPath) return null;
    const target = new URL(canonical.origin);
    target.pathname = cleanPath || url.pathname;
    target.search = url.search;
    return target.toString();
  }

  // Preview, tunnel and other non-production hosts keep their own origin and protocol.
  // Production HTTPS is enforced on the domain aliases above and at the Cloudflare edge.
  if (!cleanPath) return null;
  const target = new URL(url.toString());
  target.pathname = cleanPath;
  return target.toString();
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function upsertMetaTag(html, attribute, key, content) {
  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;
  const pattern = new RegExp(
    `<meta\\b(?=[^>]*\\b${escapeRegExp(attribute)}\\s*=\\s*["']${escapeRegExp(key)}["'])[^>]*>`,
    'i'
  );
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace(/<\/head>/i, `    ${tag}\n  </head>`);
}

function upsertCanonicalLink(html, href) {
  const tag = `<link rel="canonical" href="${escapeHtml(href)}" />`;
  const pattern = /<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>/i;
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace(/<\/head>/i, `    ${tag}\n  </head>`);
}

function resolveShareImage(value, canonicalOrigin) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) return `${canonicalOrigin}${raw}`;
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === 'https:') return parsed.toString();
    } catch {
      /* Use the default below. */
    }
  }
  return `${canonicalOrigin}${DEFAULT_SHARE_IMAGE}`;
}

function applySeoToHtml(html, seo, canonicalOrigin) {
  const canonicalUrl = `${canonicalOrigin}${seo.path}`;
  const shareImage = resolveShareImage(seo.shareImage, canonicalOrigin);
  const titleTag = `<title>${escapeHtml(seo.title)}</title>`;
  if (/<title>[\s\S]*?<\/title>/i.test(html)) html = html.replace(/<title>[\s\S]*?<\/title>/i, titleTag);
  else html = html.replace(/<\/head>/i, `    ${titleTag}\n  </head>`);
  html = upsertCanonicalLink(html, canonicalUrl);
  const metaTags = [
    ['name', 'description', seo.description],
    ['property', 'og:title', seo.title],
    ['property', 'og:description', seo.description],
    ['property', 'og:type', 'website'],
    ['property', 'og:url', canonicalUrl],
    ['property', 'og:site_name', 'Luberto’s Bakery & Deli'],
    ['property', 'og:locale', 'en_US'],
    ['property', 'og:image', shareImage],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', DEFAULT_SHARE_IMAGE_ALT],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', seo.title],
    ['name', 'twitter:description', seo.description],
    ['name', 'twitter:image', shareImage],
    ['name', 'twitter:image:alt', DEFAULT_SHARE_IMAGE_ALT]
  ];
  for (const [attribute, key, content] of metaTags) {
    html = upsertMetaTag(html, attribute, key, content);
  }
  return html;
}

async function migrateSeoTables(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS seo_pages (
        page_key TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        share_image TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      )`
    )
    .run();
}

const seoTablesReady = new WeakMap();

function ensureSeoTables(db) {
  let ready = seoTablesReady.get(db);
  if (!ready) {
    ready = migrateSeoTables(db).catch((error) => {
      seoTablesReady.delete(db);
      throw error;
    });
    seoTablesReady.set(db, ready);
  }
  return ready;
}

function normalizeSeoPage(page, row) {
  const savedTitle = row && typeof row.title === 'string' && row.title.trim() ? row.title : '';
  const savedDescription = row && typeof row.description === 'string' && row.description.trim() ? row.description : '';
  const savedImage = row && typeof row.share_image === 'string' ? row.share_image.trim() : '';
  return {
    key: page.key,
    name: page.name,
    group: page.group,
    path: page.path,
    title: savedTitle || page.title,
    description: savedDescription || page.description,
    shareImage: savedImage || page.shareImage || DEFAULT_SHARE_IMAGE,
    defaultTitle: page.title,
    defaultDescription: page.description,
    defaultShareImage: page.shareImage || DEFAULT_SHARE_IMAGE,
    customShareImage: Boolean(savedImage),
    updatedAt: row && row.updated_at ? row.updated_at : ''
  };
}

async function getSeoPage(env, page) {
  if (!env || !env.DB) return normalizeSeoPage(page, null);
  try {
    await ensureSeoTables(env.DB);
    const row = await env.DB.prepare(
      'SELECT title, description, share_image, updated_at FROM seo_pages WHERE page_key = ?'
    )
      .bind(page.key)
      .first();
    return normalizeSeoPage(page, row);
  } catch (error) {
    console.error('Could not load SEO settings', error);
    return normalizeSeoPage(page, null);
  }
}

function normalizeSeoField(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function isValidShareImage(value) {
  if (!value) return true;
  if (value.length > SEO_SHARE_IMAGE_MAX) return false;
  if (/[\s"'<>\\]/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function validateSeoPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'Please check the SEO form and try again.' };
  const pageKey = typeof body.pageKey === 'string' ? body.pageKey.trim() : '';
  const page = SEO_PAGE_BY_KEY.get(pageKey);
  if (!page) return { error: 'Choose a page from the SEO list.' };
  const title = normalizeSeoField(body.title);
  if (!title) return { error: 'Add a page title.' };
  if (title.length > SEO_TITLE_MAX) return { error: `Keep the title to ${SEO_TITLE_MAX} characters or fewer.` };
  const description = normalizeSeoField(body.description);
  if (!description) return { error: 'Add a meta description.' };
  if (description.length > SEO_DESCRIPTION_MAX) {
    return { error: `Keep the meta description to ${SEO_DESCRIPTION_MAX} characters or fewer.` };
  }
  const shareImage = normalizeSeoField(body.shareImage);
  if (!isValidShareImage(shareImage)) {
    return { error: 'Use an https:// image link or a site path that starts with /.' };
  }
  return { page, title, description, shareImage };
}

async function handleStaffSeoGet(request, env) {
  const secretConfigured = Boolean(getStaffSecret(env));
  if (!(await isStaffAuthorized(request, env))) {
    return json(
      { error: secretConfigured ? 'Please sign in to view SEO settings.' : 'Staff access is not set up yet.' },
      secretConfigured ? 401 : 503
    );
  }
  const rows = new Map();
  let databaseReady = Boolean(env.DB);
  if (env.DB) {
    try {
      await ensureSeoTables(env.DB);
      const { results } = await env.DB.prepare(
        'SELECT page_key, title, description, share_image, updated_at FROM seo_pages'
      ).all();
      for (const row of results || []) rows.set(row.page_key, row);
    } catch (error) {
      console.error('Could not load SEO settings', error);
      return json({ error: 'Could not load SEO settings right now. Try again.' }, 503);
    }
  }
  return json({
    pages: SEO_PAGES.map((page) => normalizeSeoPage(page, rows.get(page.key))),
    limits: { title: SEO_TITLE_MAX, description: SEO_DESCRIPTION_MAX, shareImage: SEO_SHARE_IMAGE_MAX },
    defaultShareImage: DEFAULT_SHARE_IMAGE,
    databaseReady
  });
}

async function handleStaffSeoSave(request, env) {
  if (!isSameOrigin(request, env)) return json({ error: 'Updates must come from this site.' }, 403);
  const secretConfigured = Boolean(getStaffSecret(env));
  if (!(await isStaffAuthorized(request, env))) {
    return json(
      { error: secretConfigured ? 'Please sign in to edit SEO settings.' : 'Staff access is not set up yet.' },
      secretConfigured ? 401 : 503
    );
  }
  if (!isJsonContentType(request)) return json({ error: 'Please check the SEO form and try again.' }, 415);
  const parsed = await readJsonBody(request, 8000);
  if (parsed.error === 'too_large') return json({ error: 'That SEO update is too large.' }, 413);
  if (parsed.error) return json({ error: 'Please check the SEO form and try again.' }, 400);
  const validated = validateSeoPayload(parsed.value);
  if (validated.error) return json({ error: validated.error }, 400);
  if (!env.DB) return json({ error: 'SEO settings need the database. Bind the D1 database first.' }, 503);
  const updatedAt = new Date().toISOString();
  try {
    await ensureSeoTables(env.DB);
    await env.DB.prepare(
      `INSERT INTO seo_pages (page_key, title, description, share_image, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(page_key) DO UPDATE SET
         title = excluded.title,
         description = excluded.description,
         share_image = excluded.share_image,
         updated_at = excluded.updated_at`
    )
      .bind(validated.page.key, validated.title, validated.description, validated.shareImage, updatedAt)
      .run();
  } catch (error) {
    console.error('Could not save SEO settings', error);
    return json({ error: 'Could not save SEO settings right now. Try again.' }, 503);
  }
  const saved = normalizeSeoPage(validated.page, {
    title: validated.title,
    description: validated.description,
    share_image: validated.shareImage,
    updated_at: updatedAt
  });
  return json({ page: saved });
}

function getClientIp(request) {
  return cleanText(request.headers.get('CF-Connecting-IP') || '', 64) || 'unknown';
}

function checkMemoryRateLimit(bucket, identifier, limit, windowMs) {
  const now = Date.now();
  const windowKey = Math.floor(now / windowMs);
  const key = `${bucket}:${identifier}:${windowKey}`;
  if (rateLimitMemory.size > 5000) {
    for (const [entryKey, entry] of rateLimitMemory) {
      if (entry.expiresAt <= now) rateLimitMemory.delete(entryKey);
    }
    if (rateLimitMemory.size > 5000) rateLimitMemory.clear();
  }
  const existing = rateLimitMemory.get(key);
  const count = existing && existing.expiresAt > now ? existing.count + 1 : 1;
  const expiresAt = (windowKey + 1) * windowMs;
  rateLimitMemory.set(key, { count, expiresAt });
  return {
    allowed: count <= limit,
    retryAfter: Math.max(1, Math.ceil((expiresAt - now) / 1000))
  };
}

async function hashRateIdentifier(value) {
  try {
    const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(String(value)));
    return [...new Uint8Array(digest)]
      .slice(0, 16)
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return 'unknown';
  }
}

async function checkD1RateLimit(env, bucket, identifier, limit, windowMs) {
  const fallback = () => checkMemoryRateLimit(bucket, identifier, limit, windowMs);
  if (!env || !env.DB) return fallback();
  const now = Date.now();
  const windowKey = Math.floor(now / windowMs);
  const expiresAt = (windowKey + 1) * windowMs;
  try {
    await ensureSecurityTables(env.DB);
    const hashed = await hashRateIdentifier(identifier);
    const key = `${bucket}:${hashed}:${windowKey}`;
    await env.DB.prepare(
      `INSERT INTO rate_limits (bucket_key, count, expires_at) VALUES (?, 1, ?)
       ON CONFLICT(bucket_key) DO UPDATE SET count = count + 1`
    )
      .bind(key, expiresAt)
      .run();
    const row = await env.DB.prepare('SELECT count FROM rate_limits WHERE bucket_key = ?')
      .bind(key)
      .first();
    const count = row ? Number(row.count) : 1;
    if (count <= 2 || count % 50 === 0) {
      env.DB.prepare('DELETE FROM rate_limits WHERE expires_at < ?')
        .bind(now - 60000)
        .run()
        .catch(() => {});
    }
    return {
      allowed: count <= limit,
      retryAfter: Math.max(1, Math.ceil((expiresAt - now) / 1000))
    };
  } catch (error) {
    console.error('Rate limit store failed', error);
    return fallback();
  }
}

function getCaptchaConfig(env) {
  const siteKey = cleanEnv(env.TURNSTILE_SITE_KEY);
  const secret = cleanEnv(env.TURNSTILE_SECRET_KEY);
  return { siteKey, secret, configured: Boolean(siteKey && secret) };
}

async function verifyCaptcha(env, token, remoteIp) {
  const { secret, configured } = getCaptchaConfig(env);
  if (!configured) return { configured: false, ok: false };
  const value = typeof token === 'string' ? token.trim() : '';
  if (!value || value.length > 2048) return { configured: true, ok: false };
  try {
    const form = new URLSearchParams({ secret, response: value });
    if (remoteIp) form.set('remoteip', remoteIp);
    const response = await fetch(
      cleanEnv(env.TURNSTILE_VERIFY_URL) || 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
        signal: AbortSignal.timeout(8000)
      }
    );
    if (!response.ok) return { configured: true, ok: false };
    const data = await response.json().catch(() => null);
    if (!data || data.success !== true) return { configured: true, ok: false };
    if (data.action && data.action !== 'place_order') return { configured: true, ok: false };
    return { configured: true, ok: true };
  } catch {
    return { configured: true, ok: false };
  }
}

function makeOrderNumber(pickupDate) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const random = new Uint32Array(4);
  crypto.getRandomValues(random);
  let code = '';
  for (let i = 0; i < random.length; i += 1) code += alphabet[random[i] % alphabet.length];
  return `L-${pickupDate.slice(5, 7)}${pickupDate.slice(8, 10)}-${code}`;
}

/* --------------------------------------------------------------------------
   Staff authentication
   -------------------------------------------------------------------------- */
function base64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function signStaffPayload(secret, payload) {
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, textEncoder.encode(payload));
  return base64Url(new Uint8Array(signature));
}

async function createStaffToken(secret) {
  const expires = Math.floor(Date.now() / 1000) + STAFF_SESSION_SECONDS;
  const payload = `v1.${expires}`;
  return `${payload}.${await signStaffPayload(secret, payload)}`;
}

function timingSafeEqual(a, b) {
  const left = textEncoder.encode(String(a));
  const right = textEncoder.encode(String(b));
  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    difference |= (left[i] || 0) ^ (right[i] || 0);
  }
  return difference === 0;
}

function getCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return '';
}

function getStaffSecret(env) {
  return cleanEnv(env.ORDERS_ACCESS_KEY);
}

async function isStaffAuthorized(request, env) {
  const secret = getStaffSecret(env);
  if (!secret) return false;
  const cookie = getCookie(request, STAFF_COOKIE);
  const parts = cookie.split('.');
  if (parts.length !== 3) return false;
  const [version, expiresRaw, signature] = parts;
  if (version !== 'v1' || !/^\d+$/.test(expiresRaw)) return false;
  const expires = Number(expiresRaw);
  const now = Math.floor(Date.now() / 1000);
  // Reject expired cookies and cookies with an expiry beyond the session limit.
  if (expires <= now || expires > now + STAFF_SESSION_SECONDS + 60) return false;
  const expected = await signStaffPayload(secret, `${version}.${expiresRaw}`);
  return timingSafeEqual(signature, expected);
}

function staffCookie(request, value, maxAge) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${STAFF_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

/* --------------------------------------------------------------------------
   Database
   -------------------------------------------------------------------------- */
async function migrateOrdersTable(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        order_number TEXT NOT NULL,
        created_at TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        pickup_date TEXT NOT NULL,
        pickup_time TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        items_json TEXT NOT NULL,
        subtotal_cents INTEGER NOT NULL,
        ask_qty INTEGER NOT NULL DEFAULT 0,
        priced_qty INTEGER NOT NULL DEFAULT 0,
        total_cents INTEGER NOT NULL,
        alert_status TEXT NOT NULL DEFAULT 'pending',
        alert_detail TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL DEFAULT '',
        request_id TEXT NOT NULL DEFAULT '',
        client_ip TEXT NOT NULL DEFAULT ''
      )`
    )
    .run();

  const info = await db.prepare('PRAGMA table_info(orders)').all();
  const columns = new Set((info.results || []).map((row) => row.name));
  const additions = [
    ['alert_status', "TEXT NOT NULL DEFAULT 'skipped'"],
    ['alert_detail', "TEXT NOT NULL DEFAULT ''"],
    ['updated_at', "TEXT NOT NULL DEFAULT ''"],
    ['request_id', "TEXT NOT NULL DEFAULT ''"],
    ['client_ip', "TEXT NOT NULL DEFAULT ''"]
  ];
  for (const [name, definition] of additions) {
    if (columns.has(name)) continue;
    try {
      await db.prepare(`ALTER TABLE orders ADD COLUMN ${name} ${definition}`).run();
    } catch (error) {
      if (!/duplicate column/i.test(String(error && error.message))) throw error;
    }
  }
  await db
    .prepare("CREATE UNIQUE INDEX IF NOT EXISTS orders_request_id_unique ON orders(request_id) WHERE request_id <> ''")
    .run();
}

const ordersTableReady = new WeakMap();

function ensureOrdersTable(db) {
  let ready = ordersTableReady.get(db);
  if (!ready) {
    ready = migrateOrdersTable(db).catch((error) => {
      ordersTableReady.delete(db);
      throw error;
    });
    ordersTableReady.set(db, ready);
  }
  return ready;
}

async function migrateSecurityTables(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS rate_limits (
        bucket_key TEXT PRIMARY KEY,
        count INTEGER NOT NULL,
        expires_at INTEGER NOT NULL
      )`
    )
    .run();
  await db.prepare('CREATE INDEX IF NOT EXISTS rate_limits_expires_idx ON rate_limits(expires_at)').run();
}

const securityTablesReady = new WeakMap();

function ensureSecurityTables(db) {
  let ready = securityTablesReady.get(db);
  if (!ready) {
    ready = migrateSecurityTables(db).catch((error) => {
      securityTablesReady.delete(db);
      throw error;
    });
    securityTablesReady.set(db, ready);
  }
  return ready;
}

function parseOrderRow(row) {
  let items = [];
  try {
    const parsed = JSON.parse(row.items_json || '[]');
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    items = [];
  }
  let alertStatus = row.alert_status || 'skipped';
  let alertDetail = row.alert_detail || '';
  if (alertStatus === 'pending') {
    const createdMs = Date.parse(row.created_at || '');
    if (Number.isFinite(createdMs) && Date.now() - createdMs > 5 * 60 * 1000) {
      alertStatus = 'failed';
      alertDetail = alertDetail || 'No alert confirmation was saved. The order is still in this list.';
    }
  }
  return {
    id: row.id,
    number: row.order_number,
    status: row.status,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    pickupDate: row.pickup_date,
    pickupTime: row.pickup_time,
    notes: row.notes || '',
    items,
    subtotal: Number(row.subtotal_cents || 0) / 100,
    askQty: Number(row.ask_qty || 0),
    pricedQty: Number(row.priced_qty || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
    alertStatus,
    alertDetail
  };
}

function publicOrder(order) {
  return {
    number: order.number,
    status: order.status,
    customerName: order.customerName,
    pickupDate: order.pickupDate,
    pickupTime: order.pickupTime,
    notes: order.notes,
    items: order.items.map(({ id, ...line }) => line),
    subtotal: order.subtotal,
    askQty: order.askQty,
    pricedQty: order.pricedQty,
    createdAt: order.createdAt
  };
}

/* --------------------------------------------------------------------------
   Order alerts (Resend email and Twilio text, both optional)
   -------------------------------------------------------------------------- */
function getEmailAlertConfig(env) {
  const apiKey = cleanEnv(env.RESEND_API_KEY);
  if (!apiKey) return null;
  const recipients = (cleanEnv(env.ORDER_ALERT_EMAIL) || 'lubertospipersville@gmail.com')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  if (recipients.length === 0) return null;
  return {
    apiKey,
    to: recipients,
    from: cleanEnv(env.ORDER_ALERT_FROM) || "Luberto's Pickup Orders <onboarding@resend.dev>",
    apiUrl: cleanEnv(env.RESEND_API_URL) || 'https://api.resend.com/emails'
  };
}

function normalizeTwilioNumber(value) {
  const raw = cleanEnv(value);
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+') && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return raw;
}

function getTextAlertConfig(env) {
  const sid = cleanEnv(env.TWILIO_ACCOUNT_SID);
  const token = cleanEnv(env.TWILIO_AUTH_TOKEN);
  const from = normalizeTwilioNumber(env.TWILIO_FROM_NUMBER);
  const to = normalizeTwilioNumber(env.ORDER_ALERT_PHONE);
  if (!sid || !token || !from || !to) return null;
  return {
    sid,
    token,
    from,
    to,
    apiBase: (cleanEnv(env.TWILIO_API_BASE) || 'https://api.twilio.com').replace(/\/+$/, '')
  };
}

function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function buildOrderAlert(order) {
  const lines = [
    `New pickup order ${order.number}`,
    `Customer: ${order.customerName}, ${order.customerPhone}`,
    `Pickup: ${formatDateLong(order.pickupDate)} at ${order.pickupTime}`,
    ''
  ];
  for (const line of order.lines) {
    lines.push(
      `${line.qty} x ${line.name} - ${line.lineTotal == null ? 'ask for price' : money(line.lineTotal)}`
    );
  }
  lines.push('');
  if (order.pricedQty > 0) lines.push(`Subtotal (priced items): ${money(order.subtotalCents / 100)}`);
  if (order.askQty > 0) {
    lines.push(`${order.askQty} ${order.askQty === 1 ? 'item is' : 'items are'} marked "Ask for price". Confirm at pickup.`);
  }
  if (order.notes) lines.push('', `Notes: ${order.notes}`);
  lines.push('', 'Open the private staff order list to mark this order ready.');
  return {
    subject: `New pickup order ${order.number}: ${order.customerName}, ${formatDateShort(order.pickupDate)} at ${order.pickupTime}`,
    text: lines.join('\n')
  };
}

async function sendResendEmail(email, message) {
  try {
    const response = await fetch(email.apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${email.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: email.from,
        to: email.to,
        subject: message.subject,
        text: message.text
      }),
      signal: AbortSignal.timeout(8000)
    });
    if (response.ok) return { ok: true, detail: 'email sent' };
    const body = await response.text().catch(() => '');
    return {
      ok: false,
      detail: `email failed (${response.status}${body ? `: ${cleanText(body, 140)}` : ''})`
    };
  } catch {
    return { ok: false, detail: 'email failed (connection error)' };
  }
}

async function sendTwilioText(text, message) {
  try {
    const smsBody = message.text.length > 1400 ? `${message.text.slice(0, 1370)}\n...see staff order list` : message.text;
    const form = new URLSearchParams({
      From: text.from,
      To: text.to,
      Body: smsBody
    });
    const credentials = btoa(`${text.sid}:${text.token}`);
    const response = await fetch(
      `${text.apiBase}/2010-04-01/Accounts/${encodeURIComponent(text.sid)}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: form.toString(),
        signal: AbortSignal.timeout(8000)
      }
    );
    if (response.ok) return { ok: true, detail: 'text sent' };
    const body = await response.text().catch(() => '');
    return {
      ok: false,
      detail: `text failed (${response.status}${body ? `: ${cleanText(body, 140)}` : ''})`
    };
  } catch {
    return { ok: false, detail: 'text failed (connection error)' };
  }
}

async function sendOrderAlerts(env, order) {
  const email = getEmailAlertConfig(env);
  const text = getTextAlertConfig(env);
  if (!email && !text) {
    return { status: 'not_configured', detail: 'No email or text alerts are configured.' };
  }

  const message = buildOrderAlert(order);
  const tasks = [];
  if (email) tasks.push(sendResendEmail(email, message));
  if (text) tasks.push(sendTwilioText(text, message));
  const results = await Promise.all(tasks);
  const failed = results.filter((result) => !result.ok).length;
  const status = failed === 0 ? 'sent' : failed === results.length ? 'failed' : 'partial';
  return { status, detail: results.map((result) => result.detail).join('; ').slice(0, 500) };
}

async function notifyAndMarkOrder(env, order) {
  try {
    const result = await sendOrderAlerts(env, order);
    await env.DB.prepare('UPDATE orders SET alert_status = ?, alert_detail = ? WHERE id = ?')
      .bind(result.status, result.detail, order.id)
      .run();
  } catch (error) {
    console.error('Order alert failed', error);
    try {
      await env.DB.prepare('UPDATE orders SET alert_status = ?, alert_detail = ? WHERE id = ?')
        .bind('failed', 'Alert sender error', order.id)
        .run();
    } catch {
      /* The order is already saved. A later alert state update is not critical. */
    }
  }
}

/* --------------------------------------------------------------------------
   Public order creation
   -------------------------------------------------------------------------- */
async function handleCreateOrder(request, env, ctx) {
  if (!isSameOrigin(request, env)) {
    return json({ error: 'This order must come from the Luberto’s website.' }, 403);
  }
  if (!isJsonContentType(request)) {
    return json({ error: 'Please check the order and try again.' }, 415);
  }
  const parsedBody = await readJsonBody(request, MAX_ORDER_BODY_BYTES);
  if (parsedBody.error === 'too_large') {
    return json({ error: 'That order is too large. Please call (215) 766-2744.' }, 413);
  }
  if (parsedBody.error) {
    return json({ error: 'Please check the order and try again.' }, 400);
  }
  const body = parsedBody.value;

  const headerValue = request.headers.get('Idempotency-Key');
  const headerRequestId = typeof headerValue === 'string' ? headerValue.trim() : '';
  const bodyRequestId = typeof body.requestId === 'string' ? body.requestId.trim() : '';
  const requestId = bodyRequestId || headerRequestId;
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return json({ error: 'Please refresh the page and try again.' }, 400);
  }

  if (!env.DB) {
    return json(
      { error: 'Online ordering is not available right now. Please call (215) 766-2744.' },
      503
    );
  }
  const clientIp = cleanText(request.headers.get('CF-Connecting-IP') || '', 45);
  const requestLimit = await checkD1RateLimit(
    env,
    'order-request',
    clientIp || 'unknown',
    ORDER_REQUEST_LIMIT,
    ORDER_REQUEST_WINDOW_MS
  );
  if (!requestLimit.allowed) {
    return json(
      {
        error:
          'Too many order requests came from this connection. Please wait a few minutes or call (215) 766-2744.'
      },
      429,
      { 'Retry-After': String(requestLimit.retryAfter) }
    );
  }
  try {
    await ensureOrdersTable(env.DB);
    const existing = await env.DB.prepare('SELECT * FROM orders WHERE request_id = ?')
      .bind(requestId)
      .first();
    if (existing) return json({ order: publicOrder(parseOrderRow(existing)) }, 200);
  } catch (error) {
    console.error('Could not check order request', error);
    return json(
      { error: 'We couldn’t save your order right now. Please call (215) 766-2744.' },
      503
    );
  }

  const customerName = cleanText(body.customerName, 80);
  if (!customerName) return json({ error: 'Please add a name for the order.' }, 400);

  const customerPhone = cleanText(body.customerPhone, 24);
  const phoneDigits = customerPhone.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    return json({ error: 'Please add a phone number so we can reach you about your order.' }, 400);
  }

  const notes = cleanText(body.notes, 500);
  const pickupDate = typeof body.pickupDate === 'string' ? body.pickupDate : '';
  const pickupTime = cleanText(body.pickupTime, 20);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pickupDate) || dateToStr(parseDate(pickupDate)) !== pickupDate) {
    return json({ error: 'Please choose a pickup date.' }, 400);
  }
  const now = getEasternNow();
  if (pickupDate < now.dateStr || pickupDate > addDays(now.dateStr, 365)) {
    return json({ error: 'Please choose today or a later pickup date.' }, 400);
  }
  const slots = getPickupSlots(pickupDate, now).map(formatMinutes);
  if (slots.length === 0) {
    return json({ error: 'There are no pickup times left for that day. Please choose another date.' }, 400);
  }
  if (!slots.includes(pickupTime)) {
    return json({ error: 'That pickup time is no longer available. Please choose another time.' }, 400);
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return json({ error: 'Your order is empty. Add an item from the menu.' }, 400);
  }
  if (body.items.length > 60) {
    return json({ error: 'That order has too many different items. Please call (215) 766-2744.' }, 400);
  }

  const quantities = new Map();
  for (const raw of body.items) {
    const id = raw && typeof raw.id === 'string' ? raw.id : '';
    if (!Object.prototype.hasOwnProperty.call(CATALOG, id)) {
      return json({ error: 'One of the items is no longer on the online menu. Please remove it and try again.' }, 400);
    }
    if (typeof raw.qty !== 'number') {
      return json({ error: 'Please check the item quantities and try again.' }, 400);
    }
    const qty = raw.qty;
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return json({ error: 'Please check the item quantities and try again.' }, 400);
    }
    const merged = (quantities.get(id) || 0) + qty;
    if (merged > 99) {
      return json({ error: 'Please call (215) 766-2744 for an order that large.' }, 400);
    }
    quantities.set(id, merged);
  }

  let subtotalCents = 0;
  let askQty = 0;
  let pricedQty = 0;
  const lines = [];
  for (const [id, qty] of quantities) {
    const [name, priceCents] = CATALOG[id];
    if (priceCents == null) {
      askQty += qty;
      lines.push({ id, name, qty, unitPrice: null, lineTotal: null });
    } else {
      subtotalCents += priceCents * qty;
      pricedQty += qty;
      lines.push({
        id,
        name,
        qty,
        unitPrice: priceCents / 100,
        lineTotal: (priceCents * qty) / 100
      });
    }
  }

  const number = makeOrderNumber(pickupDate);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  let recentCount = 0;
  if (clientIp) {
    try {
      const windowStart = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const recent = await env.DB.prepare(
        'SELECT COUNT(*) AS count FROM orders WHERE client_ip = ? AND created_at > ?'
      )
        .bind(clientIp, windowStart)
        .first();
      recentCount = recent ? Number(recent.count) : 0;
    } catch (error) {
      console.error('Could not check order limit', error);
      return json(
        { error: 'We couldn’t save your order right now. Please call (215) 766-2744.' },
        503
      );
    }
  }
  if (clientIp && recentCount >= 6) {
    return json(
      { error: 'Too many orders came from this connection. Please wait a few minutes or call (215) 766-2744.' },
      429,
      { 'Retry-After': '300' }
    );
  }

  const captcha = await verifyCaptcha(env, body.captchaToken, clientIp);
  if (!captcha.configured) {
    return json(
      {
        error: 'Online ordering is not available right now. Please call (215) 766-2744.',
        code: 'captcha_not_configured'
      },
      503
    );
  }
  if (!captcha.ok) {
    return json(
      {
        error: 'We could not verify that you are human. Please complete the security check and try again.',
        code: 'captcha_failed'
      },
      403
    );
  }

  try {
    await env.DB.prepare(
      `INSERT INTO orders (
        id, order_number, created_at, status, customer_name, customer_phone,
        pickup_date, pickup_time, notes, items_json, subtotal_cents, ask_qty, priced_qty,
        total_cents, alert_status, alert_detail, updated_at, request_id, client_ip
      ) VALUES (?, ?, ?, 'new', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', '', ?, ?, ?)`
    )
      .bind(
        id,
        number,
        createdAt,
        customerName,
        customerPhone,
        pickupDate,
        pickupTime,
        notes,
        JSON.stringify(lines),
        subtotalCents,
        askQty,
        pricedQty,
        subtotalCents,
        createdAt,
        requestId,
        clientIp
      )
      .run();
  } catch (error) {
    if (/unique/i.test(String(error && error.message))) {
      try {
        const existing = await env.DB.prepare('SELECT * FROM orders WHERE request_id = ?')
          .bind(requestId)
          .first();
        if (existing) return json({ order: publicOrder(parseOrderRow(existing)) }, 200);
      } catch {
        /* Fall through to the save error below. */
      }
    }
    console.error('Could not save order', error);
    return json(
      { error: 'We couldn’t save your order right now. Please call (215) 766-2744.' },
      503
    );
  }

  const alertOrder = {
    id,
    number,
    customerName,
    customerPhone,
    pickupDate,
    pickupTime,
    notes,
    lines,
    subtotalCents,
    askQty,
    pricedQty
  };
  const alertWork = notifyAndMarkOrder(env, alertOrder);
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(alertWork);
  else await alertWork;

  return json(
    {
      order: {
        number,
        status: 'new',
        customerName,
        pickupDate,
        pickupTime,
        notes,
        items: lines.map(({ id: lineId, ...line }) => line),
        subtotal: subtotalCents / 100,
        askQty,
        pricedQty,
        createdAt
      }
    },
    201
  );
}

/* --------------------------------------------------------------------------
   Private staff order list
   -------------------------------------------------------------------------- */
async function handleStaffSession(request, env) {
  return json({
    configured: Boolean(getStaffSecret(env)),
    authenticated: await isStaffAuthorized(request, env),
    alerts: {
      email: Boolean(getEmailAlertConfig(env)),
      text: Boolean(getTextAlertConfig(env))
    }
  });
}

async function handleStaffLogin(request, env) {
  if (!isSameOrigin(request, env)) return json({ error: 'Sign in must come from this site.' }, 403);
  if (!isJsonContentType(request)) return json({ error: 'Enter the staff passcode.' }, 415);
  const secret = getStaffSecret(env);
  if (!secret) {
    return json(
      { error: 'Staff access is not set up yet. Add a secret named ORDERS_ACCESS_KEY.' },
      503
    );
  }
  const loginLimit = await checkD1RateLimit(
    env,
    'staff-login',
    getClientIp(request),
    STAFF_LOGIN_LIMIT,
    STAFF_LOGIN_WINDOW_MS
  );
  if (!loginLimit.allowed) {
    return json(
      { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
      429,
      { 'Retry-After': String(loginLimit.retryAfter) }
    );
  }
  const parsed = await readJsonBody(request, MAX_LOGIN_BODY_BYTES);
  if (parsed.error === 'too_large') return json({ error: 'Enter the staff passcode.' }, 413);
  if (parsed.error) return json({ error: 'Enter the staff passcode.' }, 400);
  const key = typeof parsed.value.accessKey === 'string' ? parsed.value.accessKey : '';
  if (!key || key.length > 256 || !timingSafeEqual(key, secret)) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return json({ error: 'That passcode is not correct.' }, 401);
  }
  return json(
    { ok: true },
    200,
    { 'Set-Cookie': staffCookie(request, await createStaffToken(secret), STAFF_SESSION_SECONDS) }
  );
}

function handleStaffLogout(request, env) {
  if (!isSameOrigin(request, env)) return json({ error: 'Sign out must come from this site.' }, 403);
  return json({ ok: true }, 200, { 'Set-Cookie': staffCookie(request, '', 0) });
}

async function handleStaffOrders(request, env) {
  const secretConfigured = Boolean(getStaffSecret(env));
  if (!(await isStaffAuthorized(request, env))) {
    return json(
      { error: secretConfigured ? 'Please sign in to view orders.' : 'Staff access is not set up yet.' },
      secretConfigured ? 401 : 503
    );
  }
  if (!env.DB) return json({ error: 'The orders database is not available.' }, 503);
  await ensureOrdersTable(env.DB);
  const { results } = await env.DB.prepare(
    'SELECT * FROM orders ORDER BY created_at DESC LIMIT 250'
  ).all();
  return json({
    orders: (results || []).map(parseOrderRow),
    alerts: {
      email: Boolean(getEmailAlertConfig(env)),
      text: Boolean(getTextAlertConfig(env))
    },
    serverTime: new Date().toISOString()
  });
}

async function handleStaffOrderStatus(request, env, id) {
  if (!isSameOrigin(request, env)) return json({ error: 'Updates must come from this site.' }, 403);
  if (!(await isStaffAuthorized(request, env))) {
    return json(
      { error: getStaffSecret(env) ? 'Please sign in to update orders.' : 'Staff access is not set up yet.' },
      getStaffSecret(env) ? 401 : 503
    );
  }
  if (!isJsonContentType(request)) return json({ error: 'Choose a status for the order.' }, 415);
  const parsed = await readJsonBody(request, MAX_STATUS_BODY_BYTES);
  if (parsed.error === 'too_large') return json({ error: 'That update is too large.' }, 413);
  if (parsed.error) return json({ error: 'Choose a status for the order.' }, 400);
  const status = typeof parsed.value.status === 'string' ? parsed.value.status : '';
  if (!ORDER_STATUSES.includes(status)) {
    return json({ error: 'That order status is not valid.' }, 400);
  }
  if (!env.DB) return json({ error: 'The orders database is not available.' }, 503);
  await ensureOrdersTable(env.DB);
  const existing = await env.DB.prepare('SELECT id FROM orders WHERE id = ?').bind(id).first();
  if (!existing) return json({ error: 'Order not found.' }, 404);
  const updatedAt = new Date().toISOString();
  await env.DB.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?')
    .bind(status, updatedAt, id)
    .run();
  const row = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first();
  return json({ order: parseOrderRow(row) });
}

function wantsHtmlNotFoundPage(request, url) {
  const accept = request.headers.get('Accept') || '';
  if (accept.includes('text/html')) return true;
  if (accept && !accept.includes('*/*')) return false;
  const lastSegment = url.pathname.slice(url.pathname.lastIndexOf('/') + 1);
  return !lastSegment.includes('.');
}

async function serveNotFoundPage(request, env) {
  const assetUrl = new URL(request.url);
  // The assets layer redirects .html paths to pretty URLs, so request the clean /404 path.
  assetUrl.pathname = '/404';
  assetUrl.search = '';
  const page = await env.ASSETS.fetch(
    new Request(assetUrl.toString(), {
      method: request.method === 'HEAD' ? 'HEAD' : 'GET',
      headers: request.headers
    })
  );
  const headers = new Headers(page.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers });
}

async function serveStaffPage(request, env) {
  const assetUrl = new URL(request.url);
  // The assets layer redirects .html paths to pretty URLs, so request the directory index directly.
  assetUrl.pathname = '/staff/orders/';
  assetUrl.search = '';
  const response = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: 'GET', headers: request.headers }));
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Content-Security-Policy', STAFF_PAGE_CSP);
  return new Response(response.body, { status: response.status, headers });
}

async function handleApiRequest(request, env, ctx, url, method) {
  const burst = checkMemoryRateLimit(
    'api-burst',
    getClientIp(request),
    API_BURST_LIMIT,
    API_BURST_WINDOW_MS
  );
  if (!burst.allowed) {
    return json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      429,
      { 'Retry-After': String(burst.retryAfter) }
    );
  }
  if (url.pathname === '/api/orders/config') {
    if (method === 'GET') {
      const captcha = getCaptchaConfig(env);
      return json({
        captcha: {
          configured: captcha.configured,
          siteKey: captcha.configured ? captcha.siteKey : ''
        }
      });
    }
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
  }
  if (url.pathname === '/api/orders') {
    if (method === 'POST') return handleCreateOrder(request, env, ctx);
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }
  if (url.pathname === '/api/staff/session') {
    if (method === 'GET') return handleStaffSession(request, env);
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
  }
  if (url.pathname === '/api/staff/login') {
    if (method === 'POST') return handleStaffLogin(request, env);
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }
  if (url.pathname === '/api/staff/logout') {
    if (method === 'POST') return handleStaffLogout(request, env);
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }
  if (url.pathname === '/api/staff/orders') {
    if (method === 'GET') return handleStaffOrders(request, env);
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET' });
  }
  if (url.pathname === '/api/staff/seo') {
    if (method === 'GET') return handleStaffSeoGet(request, env);
    if (method === 'POST') return handleStaffSeoSave(request, env);
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET, POST' });
  }
  const orderMatch = url.pathname.match(/^\/api\/staff\/orders\/([A-Za-z0-9-]+)$/);
  if (orderMatch) {
    if (method === 'POST') return handleStaffOrderStatus(request, env, orderMatch[1]);
    return json({ error: 'Method not allowed.' }, 405, { Allow: 'POST' });
  }
  return json({ error: 'Not found.' }, 404);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const redirectTarget = getHttpsOrCanonicalRedirect(url, env);
    if (redirectTarget) {
      return withSecurityHeaders(
        new Response(null, {
          status: 301,
          headers: { Location: redirectTarget, 'Cache-Control': 'public, max-age=3600' }
        }),
        url
      );
    }

    const method = request.method;

    if (url.pathname.startsWith('/api/')) {
      const originCheck = checkOrigin(request, env);
      if (!originCheck.ok) {
        return json({ error: 'This request must come from the Luberto’s website.' }, 403, {
          Vary: 'Origin',
          'X-Content-Type-Options': 'nosniff'
        });
      }
      if (method === 'OPTIONS') {
        const headers = new Headers({
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          Vary: 'Origin'
        });
        if (originCheck.origin) {
          headers.set('Access-Control-Allow-Origin', originCheck.origin);
          headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
          headers.set('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key');
          headers.set('Access-Control-Max-Age', '600');
        }
        return new Response(null, { status: 204, headers });
      }
      const apiResponse = await handleApiRequest(request, env, ctx, url, method);
      return withApiHeaders(apiResponse, originCheck, url);
    }

    if (url.pathname === '/staff' || url.pathname === '/staff/') {
      return Response.redirect(new URL('/staff/orders', url).toString(), 302);
    }
    const isGetOrHead = method === 'GET' || method === 'HEAD';
    if (url.pathname === '/staff/orders' || url.pathname === '/staff/orders/' || url.pathname === '/staff/orders.html') {
      if (!isGetOrHead) return json({ error: 'Method not allowed.' }, 405, { Allow: 'GET, HEAD' });
      return withSecurityHeaders(await serveStaffPage(request, env), url);
    }
    if (isGetOrHead && (url.pathname === '/404' || url.pathname === '/404/' || url.pathname === '/404.html')) {
      return withSecurityHeaders(await serveNotFoundPage(request, env), url);
    }

    const seoPage = SEO_PAGE_BY_PATH.get(url.pathname);
    if (method === 'GET' && seoPage) {
      const pageSeo = await getSeoPage(env, seoPage);
      const pageResponse = await env.ASSETS.fetch(request);
      if (pageResponse.ok && /text\/html/i.test(pageResponse.headers.get('Content-Type') || '')) {
        const html = applySeoToHtml(await pageResponse.text(), pageSeo, getCanonicalOrigin(env));
        const headers = new Headers(pageResponse.headers);
        headers.delete('Content-Length');
        headers.delete('ETag');
        headers.delete('Last-Modified');
        headers.set('Cache-Control', 'no-cache');
        return withSecurityHeaders(
          new Response(html, { status: pageResponse.status, statusText: pageResponse.statusText, headers }),
          url
        );
      }
      return withSecurityHeaders(pageResponse, url);
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status === 404 && isGetOrHead && wantsHtmlNotFoundPage(request, url)) {
      return withSecurityHeaders(await serveNotFoundPage(request, env), url);
    }
    return withSecurityHeaders(response, url);
  }
};
