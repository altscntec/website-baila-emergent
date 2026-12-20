import { useEffect } from 'react';
import { trackTicketClick } from '../../utils/tracking';
import { CONSENT_KEY, BUNNY_LOGO } from '../../utils/constants';

// Link-in-bio page (/links). Standalone: no site nav, no floating CTA.
// Tracking is consent-aware, like quiz/analytics.js:
//  * dataLayer (GTM-M3Z7P43H, loaded by CookieConsentProvider) is only written with analytics or marketing consent.
//  * Meta / TikTok events only fire when marketing consent has loaded window.fbq / window.ttq.
//  * The page view itself comes from the pixels' own PageView on load; GTM sees it through its history/page triggers.
const LINKS = [
  { id: 'nye-amsterdam', title: 'NYE AMSTERDAM XL - BAILA DEMBOW / IJLAND', url: 'https://weeztix.shop/v9f38e5c', img: '/images/events/ijland-nye-dec31-2026.png', ticket: true },
  { id: 'nye-rotterdam', title: 'NYE Rotterdam / Reverse 23:59 till 05:00', url: 'https://weeztix.shop/n83feb3t', img: '/images/events/rotterdam-reverse-nye-dec31-2026.png', ticket: true },
  { id: 'maassilo-0602', title: '06/02 Rotterdam - MAASSILO', url: 'https://weeztix.shop/4s84rxxa', img: '/images/events/rotterdam-maassilo-feb6-2027.png', ticket: true },
  { id: 'westwood-1601', title: '16/01 Den Haag - WESTWOOD', url: 'https://weeztix.shop/rw9qseqg', img: '/images/events/denhaag-westwood-jan16-2027.png', ticket: true },
  { id: 'supperclub-3001', title: '30/01 Amsterdam - SUPPERCLUB', url: 'https://weeztix.shop/z9xgcjv6', img: '/images/events/amsterdam-supperclub-jan30-2027.png', ticket: true },
  { id: 'halloween-2027', title: 'Baila Dembow Halloween 2027', url: 'https://bailadembow.com/halloween/2027' },
  { id: 'coffee-rave', title: 'The Coffee Rave - Community (WhatsApp, free to join)', url: 'https://chat.whatsapp.com/FwQliXbQuH33SfUlNsFr2O?mode=gi_t' },
  { id: 'instagram', title: 'Baila Dembow Official Instagram', url: 'https://www.instagram.com/baila.dembow' },
  { id: 'website', title: 'Baila Dembow: Latin Events & Tickets | Amsterdam', url: 'https://bailadembow.com/' },
  { id: 'tiktok', title: 'Baila Dembow on TikTok', url: 'https://tiktok.com/@baila.dembow' },
  { id: 'facebook-photos', title: 'Baila Dembow: Last Event Photo Albums', url: 'https://www.facebook.com/baila.dembow/photos_albums' },
];

const readConsent = () => {
  try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null') || {}; } catch (_) { return {}; }
};
const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

const trackLinkClick = (link, position) => {
  const c = readConsent();
  const eventId = uuid();
  const params = { link_id: link.id, link_title: link.title, link_url: link.url, link_position: position };
  if ((c.analytics || c.marketing) && typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'link_click', event_id: eventId, page: 'links', ...params });
  }
  if (c.marketing && typeof window !== 'undefined') {
    const px = { content_name: link.title, content_category: 'Links', content_ids: [link.id] };
    if (window.fbq) { try { window.fbq('trackCustom', 'LinkClick', px, { eventID: eventId }); } catch (_) { /* pixel blocked */ } }
    if (window.ttq) { try { window.ttq.track('ClickButton', px, { event_id: eventId }); } catch (_) { /* pixel blocked */ } }
  }
  // Ticket shop links are the same "InitiateCheckout" signal the rest of the site sends.
  if (link.ticket) trackTicketClick(link.title, link.url);
};

const css = `
.lk-page{position:relative;min-height:100vh;color:#fff;font-family:Poppins,system-ui,sans-serif;background:#0b0710;overflow-x:hidden}
.lk-bg,.lk-vid{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.lk-bg{background:#0b0710 url(/images/world/barrio-hero-real.jpg) center/cover;filter:blur(24px) brightness(.5);transform:scale(1.1)}
.lk-vid{filter:brightness(.5)}
.lk-wrap{position:relative;z-index:1;max-width:700px;margin:0 auto;padding:20px 16px 60px}
.lk-card{background:rgba(0,0,0,.35);border-radius:32px;padding:34px 18px 24px;backdrop-filter:blur(6px)}
.lk-avatar{width:112px;height:112px;border-radius:50%;margin:0 auto 14px;background:#000 center/cover;border:3px solid #fff}
.lk-card h1{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:34px;line-height:1.1;text-align:center;margin:0 0 8px;color:#e6cdfd}
.lk-bio{text-align:center;font-weight:500;margin:0 auto 22px;max-width:520px}
.lk-link{display:block;position:relative;margin:0 auto 14px;border-radius:26px;background:rgba(255,255,255,.55);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);color:#111;text-decoration:none;font-weight:500;overflow:hidden;transition:transform .15s}
.lk-link:hover{transform:scale(1.015)}
.lk-img{margin:16px 16px 0;border-radius:18px;aspect-ratio:1/1;background:#000 center/cover}
.lk-t{padding:16px 48px;text-align:center}
.lk-link.noimg .lk-t{padding:20px 48px}
.lk-dots{position:absolute;right:16px;bottom:14px;opacity:.7}
.lk-link.noimg .lk-dots{bottom:auto;top:50%;transform:translateY(-50%)}
`;

export const LinksPage = () => {
  useEffect(() => { document.body.style.background = '#0b0710'; }, []);
  return (
    <div className="lk-page">
      <style>{css}</style>
      <div className="lk-bg" />
      <video className="lk-vid" src="/links/bg.mp4" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
      <div className="lk-wrap">
        <div className="lk-card">
          <div className="lk-avatar" style={{ backgroundImage: `url(${BUNNY_LOGO})` }} role="img" aria-label="Baila Dembow" />
          <h1>Reggaeton, Dembow &amp; Latin Hits</h1>
          <p className="lk-bio">Bringing Latin music lovers together through music, dance &amp; community. Find your next Baila Dembow night ↓</p>
          {LINKS.map((l, i) => (
            <a
              key={l.id}
              className={`lk-link ${l.img ? '' : 'noimg'}`}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackLinkClick(l, i + 1)}
            >
              {l.img && <div className="lk-img" style={{ backgroundImage: `url(${l.img})` }} />}
              <div className="lk-t">{l.title}</div>
              <span className="lk-dots" aria-hidden="true">⋮</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
