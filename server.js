import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';

const root = path.dirname(fileURLToPath(import.meta.url));
const { PREVIEW_USER = 'preview', PREVIEW_PASSWORD, PORT = 3000, NODE_ENV } = process.env;

// The site is a private preview: it will not start without a real password.
if (!PREVIEW_PASSWORD || PREVIEW_PASSWORD.length < 8) {
  console.error('Set PREVIEW_PASSWORD (at least 8 characters) before starting the server.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1); // hosting platforms sit behind one proxy
app.disable('x-powered-by');

app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'"],
      fontSrc: ["'self'"],
      baseUri: ["'none'"],
      formAction: ["'none'"],
      frameAncestors: ["'none'"],            // nobody can embed the site in their own page
      ...(NODE_ENV === 'production' ? { upgradeInsecureRequests: [] } : {}),
    },
  },
  crossOriginResourcePolicy: { policy: 'same-origin' }, // other sites cannot hotlink the photos
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));

app.use((req, res, next) => {
  res.set('X-Robots-Tag', 'noindex, nofollow, noarchive, noimageindex');
  next();
});

// Used by the host to check the server is alive. Reveals nothing.
app.get('/healthz', (req, res) => res.type('text').send('ok'));
app.get('/robots.txt', (req, res) => res.type('text').send('User-agent: *\nDisallow: /\n'));

// Slow down anyone guessing the password.
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401 || !req.headers.authorization,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many attempts. Wait 15 minutes and try again.',
}));

const digest = (s) => crypto.createHash('sha256').update(s).digest();
const expected = digest(`${PREVIEW_USER}:${PREVIEW_PASSWORD}`);
app.use((req, res, next) => {
  const [scheme, value = ''] = (req.headers.authorization || '').split(' ');
  const given = digest(Buffer.from(value, 'base64').toString('utf8'));
  if (scheme === 'Basic' && crypto.timingSafeEqual(given, expected)) return next();
  res.set('WWW-Authenticate', 'Basic realm="Private design preview", charset="UTF-8"');
  res.set('Cache-Control', 'no-store');
  res.status(401).type('text').send('This design preview is private.');
});

app.use(compression());

// Only the built files in /public are ever served. Server code and sources stay private.
app.use(express.static(path.join(root, 'public'), {
  dotfiles: 'deny',
  index: 'index.html',
  setHeaders(res, file) {
    // File names change whenever content changes, so assets can be cached; the page itself cannot.
    res.set('Cache-Control', file.endsWith('.html') ? 'private, no-cache' : 'private, max-age=2592000, immutable');
  },
}));

app.use((req, res) => res.status(404).type('text').send('Page not found.'));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).type('text').send('Something went wrong. Reload the page.');
});

app.listen(PORT, () => console.log(`Preview running on port ${PORT}`));
