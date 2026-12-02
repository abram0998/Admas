import crypto from 'node:crypto';
import { next } from '@vercel/functions';

// Runs before every request. Nothing is served until the password is right.
const digest = (s) => crypto.createHash('sha256').update(s).digest();

export default function proxy(request) {
  const { PREVIEW_USER = 'preview', PREVIEW_PASSWORD } = process.env;
  if (!PREVIEW_PASSWORD || PREVIEW_PASSWORD.length < 8) {
    return new Response('Set PREVIEW_PASSWORD (at least 8 characters) in the Vercel project settings.', { status: 500 });
  }
  const [scheme, value = ''] = (request.headers.get('authorization') || '').split(' ');
  const given = digest(Buffer.from(value, 'base64').toString('utf8'));
  const expected = digest(`${PREVIEW_USER}:${PREVIEW_PASSWORD}`);
  if (scheme === 'Basic' && crypto.timingSafeEqual(given, expected)) return next();
  return new Response('This design preview is private.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Private design preview", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
}
