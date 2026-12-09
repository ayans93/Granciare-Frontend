// Bookings from other channels (Awaze), read from their iCal feeds.
// The feed address contains a private key, so it lives only in Vercel:
//   AWAZE_ICAL_URL          the Awaze link for the property
//   EXTERNAL_ICAL_URLS      optional, more feeds, comma-separated
// Each event blocks the entire villa from its start date to its end date (end = check-out day).

const CACHE_MS = 10 * 60 * 1000; // re-read each feed at most every 10 minutes
const TIMEOUT_MS = 6000;
let cache = { at: 0, blocks: [], errors: [] };

function feeds() {
  const list = [];
  if (process.env.AWAZE_ICAL_URL) list.push({ source: 'Awaze', url: process.env.AWAZE_ICAL_URL.trim() });
  (process.env.EXTERNAL_ICAL_URLS || '').split(',').map(s => s.trim()).filter(Boolean)
    .forEach((url, i) => list.push({ source: `Channel ${i + 1}`, url }));
  return list;
}

// "20270405" or "20270405T150000Z" → "2027-04-05"
function toYmd(v) {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(v || '');
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}
function addDays(ymd, n) {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Parses VEVENTs into { checkIn, checkOut } (dates only). */
export function parseIcs(text) {
  // Unfold continuation lines (RFC 5545: a line starting with a space/tab continues the previous one)
  const lines = String(text || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);
  const out = [];
  let ev = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { ev = {}; continue; }
    if (line === 'END:VEVENT') {
      if (ev && ev.start && !/^CANCELLED$/i.test(ev.status || '')) {
        let end = ev.end || addDays(ev.start, 1);
        if (end <= ev.start) end = addDays(ev.start, 1);
        out.push({ checkIn: ev.start, checkOut: end });
      }
      ev = null;
      continue;
    }
    if (!ev) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const name = line.slice(0, idx).split(';')[0].toUpperCase();
    const value = line.slice(idx + 1).trim();
    if (name === 'DTSTART') ev.start = toYmd(value);
    else if (name === 'DTEND') ev.end = toYmd(value);
    else if (name === 'STATUS') ev.status = value;
  }
  return out;
}

async function readFeed({ source, url }) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'text/calendar' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const text = await r.text();
    if (!text.includes('BEGIN:VCALENDAR')) throw new Error('not an iCal feed');
    return parseIcs(text).map(b => ({ ...b, accommodation: 'entire', source }));
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Date ranges booked on other channels. Never throws: a feed that cannot be read
 * keeps its last good result (when this server instance has one) and is reported in `errors`.
 */
export async function externalBlocks({ fresh = false } = {}) {
  const list = feeds();
  if (!list.length) return { blocks: [], errors: [], configured: false };
  if (!fresh && Date.now() - cache.at < CACHE_MS) return { ...cache, configured: true };

  const results = await Promise.allSettled(list.map(readFeed));
  const blocks = [];
  const errors = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') blocks.push(...r.value);
    else {
      errors.push(`${list[i].source}: ${r.reason?.message || r.reason}`);
      blocks.push(...cache.blocks.filter(b => b.source === list[i].source));
    }
  });
  if (errors.length) console.error('external calendar errors:', errors.join(' · '));
  cache = { at: Date.now(), blocks, errors };
  return { blocks, errors, configured: true };
}

/** First external booking overlapping [checkIn, checkOut), or null. Check-out day may be the next check-in. */
export function overlapping(blocks, checkIn, checkOut) {
  return blocks.find(b => b.checkIn < checkOut && b.checkOut > checkIn) || null;
}
