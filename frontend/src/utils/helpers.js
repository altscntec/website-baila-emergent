// Generate SEO-friendly event slug.
// Events can opt out of the auto-generated slug by setting `customSlug` —
// useful for standalone branded landing pages (e.g. PadelXReggaeton, the
// Kingsday weekender) that have their own dedicated route in App.js.
// Event dates are stored as plain "YYYY-MM-DD". `new Date("YYYY-MM-DD")` is UTC midnight, which is
// still the previous evening for anyone west of Amsterdam (Googlebot renders in US Pacific time, so
// Google showed "Wednesday, December 30" for New Year's Eve). Parse the day as a local calendar day
// at noon instead, so the weekday and day number are the same in every timezone.
export const eventDay = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
};

const AMS = 'Europe/Amsterdam';
const amsOffset = (date) => {
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone: AMS, timeZoneName: 'longOffset' }).formatToParts(date).find((p) => p.type === 'timeZoneName');
    const m = /GMT([+-]\d{2}:\d{2})/.exec(part?.value || '');
    if (m) return m[1];
  } catch (e) { /* old engines */ }
  return '+01:00';
};

// Start and end of an event as ISO strings in Amsterdam time ("2026-12-31T23:00:00+01:00"), for the
// structured data. `time` looks like "23:00 – 05:00"; an end earlier than the start is the next day.
export const eventPeriod = (event) => {
  // An event may pin its schema start/end explicitly (e.g. a New Year's night
  // whose "01:00" doors fall on the next calendar day). Those win over the
  // value derived from `date` + `time`, so the structured data can differ from
  // the human-facing date line without changing it.
  if (event && event.startDateTime && event.endDateTime) {
    return { startDate: event.startDateTime, endDate: event.endDateTime };
  }
  const times = String(event.time || '').match(/\d{1,2}:\d{2}/g) || [];
  const start = times[0] || '23:00';
  const end = times[1] || '05:00';
  const pad = (n) => String(n).padStart(2, '0');
  const day = eventDay(event.date);
  const stamp = (d, hm) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${hm.padStart(5, '0')}:00${amsOffset(d)}`;
  const endDay = new Date(day);
  if (end <= start) endDay.setDate(endDay.getDate() + 1);
  return { startDate: stamp(day, start), endDate: stamp(endDay, end) };
};

export const generateEventSlug = (event) => {
  if (event.customSlug) return event.customSlug;
  const date = eventDay(event.date);
  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  const year = date.getFullYear();
  const city = event.city.toLowerCase().replace(/\s+/g, '-');
  return `${city}-${day}-${month}-${year}`;
};

// Get event by slug
export const getEventBySlug = (slug, events) => {
  return events.find(event => generateEventSlug(event) === slug);
};

const SCHEMA_ORIGIN = 'https://bailadembow.com';
const abs = (u) => (!u ? u : u.startsWith('http') ? u : SCHEMA_ORIGIN + u);

// A single MusicEvent node built straight from an event record, so the event's
// own page, the homepage and the /events agenda all describe it identically and
// a new event is covered the moment it is added to EVENTS (no hand-written
// JSON-LD to forget). Price is emitted only when the record carries one.
export const musicEventSchema = (event) => {
  const { startDate, endDate } = eventPeriod(event);
  const price = String(event.price_from || '').replace(/[^0-9.]/g, '');
  return {
    '@type': 'MusicEvent',
    name: `${event.title} - Latin Event in ${event.city}`,
    url: `${SCHEMA_ORIGIN}/events/${generateEventSlug(event)}`,
    description: `${event.tagline || 'Reggaeton, dembow and Latin hits.'} ${event.city} · ${event.venue}. 18+.`,
    image: [event.image_url, `/images/events/schema/${event.id}-1x1.jpg`, `/images/events/schema/${event.id}-4x3.jpg`, `/images/events/schema/${event.id}-16x9.jpg`]
      .filter(Boolean)
      .map(abs),
    startDate,
    endDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.venue,
      address: { '@type': 'PostalAddress', addressLocality: event.city, addressCountry: 'NL' },
    },
    offers: {
      '@type': 'Offer',
      url: event.ticket_url,
      priceCurrency: 'EUR',
      ...(price ? { price } : {}),
      availability: event.sold_out ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
    },
    performer: { '@type': 'MusicGroup', name: 'Baila Dembow DJs' },
    organizer: { '@type': 'Organization', name: 'Baila Dembow', url: SCHEMA_ORIGIN },
  };
};

// EventSeries wrapping every upcoming event as a subEvent. Rendered on the
// homepage and /events (see App.js routeSeo). Built from EVENTS, so it stays in
// step with the agenda instead of the old hand-kept list that fell behind.
export const eventSeriesSchema = (events) => ({
  '@context': 'https://schema.org',
  '@type': 'EventSeries',
  name: 'Baila Dembow',
  description:
    'Baila Dembow is one of the leading Latin Event series in the Netherlands, hosting regular Reggaeton and Dembow parties across Amsterdam, Rotterdam, Leiden and beyond since 2018. Known for the iconic La Casita stage setup, the annual Amsterdam Latin Halloween Festival and Live Tribute Shows. Over 25,000 fans and growing, with sold-out events across the Netherlands.',
  url: SCHEMA_ORIGIN,
  organizer: {
    '@type': 'Organization',
    name: 'Baila Dembow',
    url: SCHEMA_ORIGIN,
    sameAs: [
      'https://www.instagram.com/baila.dembow/',
      'https://www.facebook.com/baila.dembow',
      'https://www.tiktok.com/@baila.dembow',
    ],
  },
  location: { '@type': 'Country', name: 'Netherlands' },
  genre: ['Reggaeton', 'Dembow', 'Latin Music', 'Latin Urban'],
  typicalAgeRange: '18-',
  isAccessibleForFree: false,
  subEvent: (events || []).map(musicEventSchema),
});

// FAQPage node built from an array of [question, answer] pairs or {q,a} objects,
// so the structured data always mirrors the FAQ a page actually renders.
export const faqPageSchema = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: (faqs || []).map((f) => {
    const q = Array.isArray(f) ? f[0] : f.q;
    const a = Array.isArray(f) ? f[1] : f.a;
    return { '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } };
  }),
});

// Whole calendar days from "now" (local) to the event's day. 0 = today, 1 = tomorrow, negative = past.
// Both sides are pinned to local noon so DST and timezone never shift the day boundary.
export const daysUntilEvent = (iso, now = new Date()) => {
  if (!iso) return null;
  const ev = eventDay(iso); // local noon of the event day
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
  return Math.round((ev - t) / 86400000);
};

// Standardised ticket-urgency rule for EVERY event listing (Hari, 20 Dec 2026).
// Computed automatically from the event date. A sold-out event always shows SOLD OUT and
// overrides urgency (sold-out is set by hand, never auto-changed).
//   > 10 days  -> default "Get Tickets"
//   7-10 days  -> countdown pill (top-right) + CTA "Tickets Running Low"
//   2-6 days   -> "This <Weekday>" badge (top-left) + CTA "Last Tickets"  (less than a week left)
//   1 day      -> "Tomorrow" badge (top-left)
//   day-of     -> "TONIGHT" badge (top-left, all caps)
// A manual status === 'almost_sold_out' bumps the CTA to "Last Tickets" even when far out.
// Returns: { soldOut, almost, days, corner, countdown, cta }
//   corner    = top-left takeover label ('TONIGHT' | 'Tomorrow' | 'This Friday' | ... | null)
//   countdown = top-right pill text ('In N days' | null)
//   cta       = ticket button text
export const eventUrgency = (event, now = new Date()) => {
  const soldOut = !!(event && (event.sold_out || event.status === 'sold_out'));
  const almost = !!(event && event.status === 'almost_sold_out');
  const days = event ? daysUntilEvent(event.date, now) : null;
  if (soldOut) return { soldOut: true, almost: false, days, corner: null, countdown: null, cta: 'Sold Out' };

  let corner = null;
  let countdown = null;
  let cta = 'Get Tickets';
  if (days !== null && days >= 0) {
    if (days === 0) { corner = 'TONIGHT'; cta = 'Last Tickets'; }
    else if (days === 1) { corner = 'Tomorrow'; cta = 'Last Tickets'; }
    else if (days <= 6) { corner = `This ${eventDay(event.date).toLocaleDateString('en-US', { weekday: 'long' })}`; cta = 'Last Tickets'; }
    else if (days <= 10) { countdown = `In ${days} days`; cta = 'Tickets Running Low'; }
  }
  if (almost && cta === 'Get Tickets') cta = 'Last Tickets';
  return { soldOut: false, almost, days, corner, countdown, cta };
};
