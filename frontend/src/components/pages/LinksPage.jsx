import { useEffect, useState } from 'react';
import { Instagram, Facebook, Globe, Headphones, MessageCircle, Share2, Check, ChevronRight } from 'lucide-react';
import { EVENTS, CONSENT_KEY, BUNNY_LOGO } from '../../utils/constants';
import { eventUrgency } from '../../utils/helpers';
import { trackTicketClick } from '../../utils/tracking';

// Link-in-bio page (/links). Standalone: no site nav, no floating CTA.
// Event cards are generated from EVENTS (utils/constants.js), the same data as the event pages,
// so ticket links, dates and venues can never drift from the rest of the site.
//
// Tracking is consent-aware, like quiz/analytics.js:
//  * dataLayer (GTM, loaded by CookieConsentProvider) is only written with analytics or marketing consent.
//  * Meta / TikTok events only fire when marketing consent has loaded window.fbq / window.ttq.
//  * The page view itself comes from the pixels' own PageView on load.

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const parseDay = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { y, m: m - 1, d }; };
const dayNumber = (iso) => { const { y, m, d } = parseDay(iso); return Date.UTC(y, m, d) / 86400000; };
const todayNumber = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000; };

const SOCIALS = [
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/baila.dembow', Icon: Instagram },
  { id: 'tiktok', label: 'TikTok', url: 'https://tiktok.com/@baila.dembow', Tiktok: true },
  { id: 'whatsapp-chat', label: 'WhatsApp', url: 'https://api.whatsapp.com/send?phone=31641098291', Icon: MessageCircle },
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/baila.dembow', Icon: Facebook },
  { id: 'spotify', label: 'Spotify playlist', url: 'https://open.spotify.com/user/ko9id99ngr7pbaf5mspaxvt2e/playlist/3ncPvS79Wd7SXcrNcQuKLZ?si=ewXX8131R0CTdCe1XMSUEA&dl_branch=1', Icon: Headphones },
  { id: 'website', label: 'Website', url: 'https://bailadembow.com/', Icon: Globe },
];

const MORE = [
  { id: 'coffee-rave', emoji: '☕', title: 'The Coffee Rave', sub: 'Free WhatsApp community', url: 'https://chat.whatsapp.com/FwQliXbQuH33SfUlNsFr2O?mode=gi_t' },
  { id: 'spotify-playlist', emoji: '🎧', title: 'Reggaeton & Dembow playlist', sub: 'Listen on Spotify', url: SOCIALS[4].url },
  { id: 'photo-albums', emoji: '📸', title: 'Last event photos', sub: 'Albums on Facebook', url: 'https://www.facebook.com/baila.dembow/photos_albums' },
  { id: 'all-events', emoji: '🌐', title: 'All events & tickets', sub: 'bailadembow.com', url: 'https://bailadembow.com/events' },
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
  // Ticket shop links send the same "InitiateCheckout" signal as the rest of the site.
  if (link.ticket) trackTicketClick(link.title, link.url);
};

const TikTokIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const css = `
.lk{position:relative;min-height:100vh;color:#fff;font-family:Manrope,system-ui,sans-serif;background:#0b0710;overflow-x:hidden}
.lk *{box-sizing:border-box}
.lk-bg,.lk-vid{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.lk-bg{background:#0b0710 url(/images/world/barrio-hero-real.jpg) center/cover;filter:blur(22px) brightness(.45);transform:scale(1.1)}
.lk-vid{filter:brightness(.42) saturate(1.1)}
.lk-shade{position:fixed;inset:0;z-index:0;background:linear-gradient(180deg,rgba(11,7,16,.25),rgba(11,7,16,.75))}
@media (prefers-reduced-motion:reduce){.lk-vid{display:none}}
.lk-wrap{position:relative;z-index:1;max-width:520px;margin:0 auto;padding:18px 14px calc(36px + env(safe-area-inset-bottom))}
.lk-top{display:flex;justify-content:flex-end;height:44px}
.lk-share{display:flex;align-items:center;gap:6px;height:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(15,8,22,.55);backdrop-filter:blur(10px);color:#fff;font:700 13px Manrope,sans-serif;cursor:pointer}
.lk-hero{text-align:center;margin-top:2px}
.lk-avatar{width:104px;height:104px;margin:0 auto 12px;border-radius:50%;padding:3px;background:conic-gradient(from 200deg,#ff4fa3,#8b5cf6,#38bdf8,#ff4fa3)}
.lk-avatar img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;background:#000;border:3px solid #0b0710}
.lk-hero h1{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:30px;line-height:1.08;margin:0 0 6px;color:#ead7ff;letter-spacing:.3px}
.lk-bio{margin:0 auto 10px;max-width:380px;font-size:14px;line-height:1.45;font-weight:500;color:rgba(255,255,255,.88)}
.lk-cities{display:inline-flex;gap:6px;align-items:center;margin-bottom:14px;padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.1);font-size:12px;font-weight:700;color:rgba(255,255,255,.9)}
.lk-soc{display:flex;justify-content:center;gap:10px;margin-bottom:22px;flex-wrap:wrap}
.lk-soc a{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;background:rgba(15,8,22,.55);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px);transition:transform .15s,background .15s}
.lk-soc a:hover,.lk-soc a:focus-visible{transform:translateY(-2px);background:rgba(139,92,246,.55)}
.lk-h{display:flex;align-items:center;gap:8px;margin:22px 2px 10px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.85)}
.lk-h:after{content:"";flex:1;height:1px;background:rgba(255,255,255,.18)}
.lk-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.lk-grid>a:last-child:nth-child(odd){grid-column:1/-1;width:calc(50% - 6px);justify-self:center}
.lk-ev{display:flex;flex-direction:column;border-radius:18px;overflow:hidden;color:#fff;text-decoration:none;background:rgba(15,8,22,.62);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(12px);transition:transform .15s,border-color .15s}
.lk-ev:hover,.lk-ev:focus-visible{transform:translateY(-2px);border-color:rgba(255,255,255,.4)}
.lk-poster{position:relative;aspect-ratio:4/5;background:#1a1024}
.lk-poster img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.lk-date{position:absolute;top:8px;left:8px;min-width:42px;padding:4px 7px;border-radius:10px;text-align:center;background:rgba(11,7,16,.82);backdrop-filter:blur(6px);line-height:1}
.lk-date b{display:block;font:400 19px Anton,sans-serif}
.lk-date span{font-size:9px;font-weight:800;letter-spacing:.1em;color:#ff8ac4}
.lk-tag{position:absolute;top:8px;right:8px;padding:4px 8px;border-radius:999px;font-size:10px;font-weight:800;background:#ff4fa3;color:#fff}
.lk-tag.dark{background:rgba(11,7,16,.82)}
.lk-tag.count{background:rgba(11,7,16,.82);border:1px solid rgba(255,255,255,.28)}
.lk-corner{position:absolute;top:40px;left:8px;padding:4px 9px;border-radius:8px;font-size:10px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#fff;background:linear-gradient(90deg,#ff2d7e,#ff8a3d);box-shadow:0 2px 10px rgba(255,45,126,.5)}
.lk-corner.today{background:linear-gradient(90deg,#ff1f4b,#ff7a1f);animation:lkpulse 1.4s ease-in-out infinite}
@keyframes lkpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.lk-corner.today{animation:none}}
.lk-evb{padding:10px 11px 12px;display:flex;flex-direction:column;gap:4px;flex:1}
.lk-evn{font:400 16px/1.1 Anton,sans-serif;letter-spacing:.2px;text-transform:uppercase}
.lk-evm{font-size:11.5px;line-height:1.35;color:rgba(255,255,255,.78);font-weight:600}
.lk-cta{margin-top:auto;padding-top:6px}
.lk-cta span{display:block;text-align:center;padding:8px 6px;border-radius:999px;font-size:12px;font-weight:800;background:linear-gradient(90deg,#ff4fa3,#8b5cf6);color:#fff}
.lk-cta span.off{background:rgba(255,255,255,.14);color:rgba(255,255,255,.7)}
.lk-list{display:flex;flex-direction:column;gap:10px}
.lk-row{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;color:#fff;text-decoration:none;background:rgba(15,8,22,.62);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(12px);transition:transform .15s,border-color .15s}
.lk-row:hover,.lk-row:focus-visible{transform:translateY(-1px);border-color:rgba(255,255,255,.4)}
.lk-ico{flex:none;width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;background:rgba(255,255,255,.1)}
.lk-rt{flex:1;min-width:0}
.lk-rt b{display:block;font-size:14px;font-weight:800;line-height:1.25}
.lk-rt span{display:block;font-size:12px;color:rgba(255,255,255,.72);font-weight:600}
.lk-row svg{flex:none;opacity:.6}
.lk-foot a{display:inline-block;padding:13px 6px;margin:-13px 0}
.lk-foot{margin-top:26px;text-align:center;font-size:12px;font-weight:600;color:rgba(255,255,255,.6)}
.lk a:focus-visible,.lk button:focus-visible{outline:2px solid #fff;outline-offset:2px}
`;

export const LinksPage = () => {
  // Client-only "today": the prerendered HTML lists every event, then past ones drop out and "in N days" appears.
  const [today, setToday] = useState(null);
  const [copied, setCopied] = useState(false);
  // Background video: only after the page has loaded, and never on data-saver, slow connections or reduced motion.
  const [video, setVideo] = useState(false);
  useEffect(() => {
    setToday(todayNumber());
    const c = navigator.connection;
    const slow = c && (c.saveData || /(^|-)2g$|3g/.test(c.effectiveType || ''));
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (slow || reduce) return undefined;
    const go = () => setVideo(true);
    if (document.readyState === 'complete') { go(); return undefined; }
    window.addEventListener('load', go, { once: true });
    return () => window.removeEventListener('load', go);
  }, []);

  const events = EVENTS
    .filter((e) => e.date && e.ticket_url && (today === null || dayNumber(e.date) >= today))
    .sort((a, b) => a.date.localeCompare(b.date));
  const cities = [...new Set(events.map((e) => e.city).filter(Boolean))];

  const share = async () => {
    const url = window.location.href;
    trackLinkClick({ id: 'share', title: 'Share', url }, 0);
    try {
      if (navigator.share) { await navigator.share({ title: 'Baila Dembow', url }); return; }
      await navigator.clipboard.writeText(url);
      setCopied(true); setTimeout(() => setCopied(false), 1600);
    } catch (_) { /* cancelled or blocked */ }
  };

  // link_position follows render order: socials, events, Halloween, community rows
  const socialsStart = 1;
  const eventsStart = socialsStart + SOCIALS.length;
  const halloweenPos = eventsStart + events.length;
  const moreStart = halloweenPos + 1;

  return (
    <div className="lk">
      <style>{css}</style>
      <div className="lk-bg" />
      {video && <video className="lk-vid" src="/links/bg.mp4" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />}
      <div className="lk-shade" />
      <div className="lk-wrap">
        <div className="lk-top">
          <button className="lk-share" onClick={share} aria-label="Share this page">
            {copied ? <Check size={16} /> : <Share2 size={16} />}{copied ? 'Link copied' : 'Share'}
          </button>
        </div>

        <header className="lk-hero">
          <div className="lk-avatar"><img src={BUNNY_LOGO} alt="Baila Dembow" width="98" height="98" /></div>
          <h1>Reggaeton, Dembow &amp; Latin Hits</h1>
          <p className="lk-bio">Bringing Latin music lovers together through music, dance &amp; community. Find your next Baila Dembow night 👇</p>
          {cities.length > 0 && <div className="lk-cities">📍 {cities.join(' · ')}</div>}
          <nav className="lk-soc" aria-label="Social links">
            {SOCIALS.map((s, i) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                onClick={() => trackLinkClick({ id: s.id, title: s.label, url: s.url }, socialsStart + i)}>
                {s.Tiktok ? <TikTokIcon /> : <s.Icon size={20} />}
              </a>
            ))}
          </nav>
        </header>

        {(
          <section aria-labelledby="lk-next">
            <div className="lk-h" id="lk-next">🔥 {events.length > 0 ? 'Next parties' : 'Coming up'}</div>
            <div className="lk-grid">
              {events.map((e, i) => {
                const { m, d } = parseDay(e.date);
                const name = e.title.split('//')[0].trim();
                const venue = (e.venue || '').split(',')[0];
                const soldOut = e.sold_out || e.status === 'sold_out';
                // Date-based urgency is client-only (today !== null) so the prerendered HTML never bakes a stale countdown.
                const urg = today === null ? null : eventUrgency(e);
                const link = { id: e.id, title: e.title, url: e.ticket_url, ticket: !soldOut };
                return (
                  <a key={e.id} className="lk-ev" href={e.ticket_url} target="_blank" rel="noopener noreferrer"
                    aria-label={`${e.title}, ${d} ${MONTHS[m]}`}
                    onClick={() => trackLinkClick(link, eventsStart + i)}>
                    <div className="lk-poster">
                      <img src={`/links/t/${e.id}.jpg`} alt="" width="360" height="450" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                      <div className="lk-date"><b>{d}</b><span>{MONTHS[m]}</span></div>
                      {soldOut
                        ? <div className="lk-tag dark">SOLD OUT</div>
                        : urg?.countdown && <div className="lk-tag count">{urg.countdown}</div>}
                      {urg?.corner && <div className={`lk-corner ${urg.days === 0 ? 'today' : ''}`}>{urg.corner}</div>}
                    </div>
                    <div className="lk-evb">
                      <div className="lk-evn">{name}</div>
                      <div className="lk-evm">📍 {e.city}{venue ? ` · ${venue}` : ''}<br />🕚 {(e.time || '').replace(/\s/g, '')}</div>
                      <div className="lk-cta"><span className={soldOut ? 'off' : ''}>{soldOut ? 'Sold out' : `🎟️ ${urg?.cta || 'Get Tickets'}`}</span></div>
                    </div>
                  </a>
                );
              })}
              <a className="lk-ev" href="/halloween/2027" aria-label="Halloween 2027 early-release list"
                onClick={() => trackLinkClick({ id: 'halloween-2027', title: 'Halloween 2027 early list', url: '/halloween/2027' }, halloweenPos)}>
                <div className="lk-poster">
                  <img src="/links/t/halloween-2027.jpg" alt="" width="360" height="450" loading="lazy" decoding="async" />
                  <div className="lk-date"><b>OCT</b><span>2027</span></div>
                  <div className="lk-tag">🎃 EARLY LIST</div>
                </div>
                <div className="lk-evb">
                  <div className="lk-evn">Latin Halloween</div>
                  <div className="lk-evm">🗓️ October 2027<br />🦇 Sign up for updates</div>
                  <div className="lk-cta"><span>✨ Join the list</span></div>
                </div>
              </a>
            </div>
          </section>
        )}

        <section aria-labelledby="lk-more">
          <div className="lk-h" id="lk-more">💬 Join the community</div>
          <div className="lk-list">
            {MORE.map((l, i) => (
              <a key={l.id} className="lk-row" href={l.url} target="_blank" rel="noopener noreferrer"
                onClick={() => trackLinkClick({ id: l.id, title: l.title, url: l.url }, moreStart + i)}>
                <div className="lk-ico" aria-hidden="true">{l.emoji}</div>
                <div className="lk-rt"><b>{l.title}</b><span>{l.sub}</span></div>
                <ChevronRight size={18} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <footer className="lk-foot">Made with ❤️ in the Netherlands 🇳🇱 · <a href="/" style={{ color: 'inherit' }}>bailadembow.com</a></footer>
      </div>
    </div>
  );
};
