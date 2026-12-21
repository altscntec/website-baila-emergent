import { useEffect, useState } from "react";
import { getEventBySlug, eventDay, eventPeriod, eventUrgency } from "../../utils/helpers";
import { trackTicketClick } from "../../utils/tracking";
import "../../styles/kargo.css";

// Single-event detail (Kargo v2). Dark, self-contained page reached from an
// agenda card. Keeps the old page's MusicEvent + Breadcrumb JSON-LD and ticket
// tracking; everything is driven by the real event record.

const ORIGIN = "https://bailadembow.com";

const EXPECT = [
  { k: "Music", v: "Nonstop reggaeton, dembow and Latin urban hits — Bad Bunny, Karol G, El Alfa, Rauw Alejandro and more." },
  { k: "Production", v: "CO₂, confetti, immersive lighting and dancers. The room becomes the show." },
  { k: "Crowd", v: "Latin music lovers from across the Netherlands, singing every word." },
  { k: "Venue", v: "A premium room with full bar service and a proper sound system." },
];

const longDate = (iso) => eventDay(iso).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const shortVenueName = (venue) => (venue || "").split(",")[0].trim();

export const SingleEventPageKargo = ({ eventSlug, events }) => {
  const event = getEventBySlug(eventSlug, events);
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(new Date()); }, []);

  // Amsterdam clock in the nav (matches the other kargo pages).
  useEffect(() => {
    const el = () => document.getElementById("clock");
    const tick = () => {
      const n = el();
      if (n) n.textContent = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Amsterdam", hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date());
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  // MusicEvent + Breadcrumb structured data (ported from the legacy page): only
  // emit the generated MusicEvent when no hand-curated block already covers it.
  useEffect(() => {
    if (!event) return;
    document.querySelector("#event-jsonld")?.remove();
    document.querySelector("#breadcrumb-jsonld")?.remove();

    const { startDate, endDate } = eventPeriod(event);
    const musicEventSchema = {
      "@context": "https://schema.org",
      "@type": "MusicEvent",
      name: `${event.title} - Latin Event in ${event.city}`,
      description: `${event.description} Experience the best Reggaeton, Dembow, and Latin Party vibes in the Netherlands.`,
      image: [event.image_url, ...["1x1", "4x3", "16x9"].map((r) => `/images/events/schema/${event.id}-${r}.jpg`)].map((u) => `${ORIGIN}${u}`),
      startDate,
      endDate,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: event.venue, address: { "@type": "PostalAddress", addressLocality: event.city, addressCountry: "NL" } },
      offers: {
        "@type": "Offer",
        url: event.ticket_url,
        ...(event.price_from ? { price: event.price_from.replace("€", ""), priceCurrency: "EUR" } : {}),
        availability: event.sold_out ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
      },
      performer: { "@type": "MusicGroup", name: "Baila Dembow DJs" },
      organizer: { "@type": "Organization", name: "Baila Dembow", url: ORIGIN },
    };
    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Events", item: `${ORIGIN}/events` },
        { "@type": "ListItem", position: 3, name: `Latin Event ${event.city}`, item: `${ORIGIN}/events/${eventSlug}` },
      ],
    };

    const curatedUrls = new Set([`${ORIGIN}/events/${eventSlug}`]);
    if (event.landing_page) curatedUrls.add(`${ORIGIN}${event.landing_page}`);
    const hasCurated = [...document.head.querySelectorAll('script[type="application/ld+json"]:not([id])')].some((el) => {
      try { const j = JSON.parse(el.textContent || "{}"); return j["@type"] === "MusicEvent" && curatedUrls.has(j.url); } catch { return false; }
    });
    if (!hasCurated) {
      const s = document.createElement("script");
      s.id = "event-jsonld"; s.type = "application/ld+json"; s.textContent = JSON.stringify(musicEventSchema);
      document.head.appendChild(s);
    }
    const b = document.createElement("script");
    b.id = "breadcrumb-jsonld"; b.type = "application/ld+json"; b.textContent = JSON.stringify(breadcrumbSchema);
    document.head.appendChild(b);

    return () => {
      document.querySelector("#event-jsonld")?.remove();
      document.querySelector("#breadcrumb-jsonld")?.remove();
    };
  }, [event, eventSlug]);

  if (!event) {
    return (
      <div className="ev-scroll" id="event">
        <section className="ev-hero"><div className="in">
          <span className="ev-k">Not found</span>
          <h1>Event not found.</h1>
          <p style={{ color: "rgba(233,228,226,.7)", textTransform: "none", letterSpacing: ".01em", margin: "0 0 24px", maxWidth: 460 }}>
            This night doesn't exist or has already happened.
          </p>
          <a className="ev-cta" href="/events" style={{ maxWidth: 260 }}>See all events</a>
        </div></section>
      </div>
    );
  }

  const urg = now ? eventUrgency(event, now) : null;
  const soldOut = event.sold_out || urg?.soldOut;
  const flag = urg && !soldOut ? urg.corner || urg.countdown : null;
  const tonight = urg?.corner === "TONIGHT";
  const titleMain = (event.title || "").split("//")[0].trim();

  return (
    <div>
      {/* tickets pill -> this event's checkout */}
      {event.ticket_url && !soldOut ? (
        <a className="tix" id="tix" href={event.ticket_url} target="_blank" rel="noopener noreferrer" onClick={() => trackTicketClick(event.title, event.ticket_url)}><b />Tickets<i /></a>
      ) : (
        <a className="tix" id="tix" href="/events"><b />Events<i /></a>
      )}

      <nav className="nav">
        <a className="n1" href="/archive">Archive<small id="clock">--:-- --</small></a>
        <a className="n2" href="/events">Upcoming events</a>
        <div className="brand">
          <a className="logo" href="/" aria-label="Baila Dembow">
            <img src="/kargo/logo-white.png" alt="Baila Dembow" />
            <span className="sh" aria-hidden="true" />
          </a>
          <div className="gw"><span>Reggaeton</span><i /><span>Dembow</span><i /><span>Latin hits</span></div>
        </div>
        <a className="n4" href="/experiences">Experiences</a>
        <a className="n5" href="/contact">Contact<small>Perreo para el mundo</small></a>
      </nav>

      <main className="ev-scroll" id="event">
        <section className="ev-hero">
          {event.image_url && <div className="bg"><img src={event.image_url} alt="" loading="lazy" /></div>}
          <div className="in">
            <span className="ev-k">{event.city}, Netherlands</span>
            <h1>{titleMain}</h1>
            <div className="ev-meta">
              <span>{longDate(event.date)}</span>
              <span>{event.time}</span>
              <span>{shortVenueName(event.venue)}</span>
            </div>
            {(flag || soldOut) && (
              <div style={{ marginTop: 20 }}>
                <span className={`badge${tonight ? " hot" : ""}`}><b />{soldOut ? "Sold out" : flag}</span>
              </div>
            )}
          </div>
        </section>

        <div className="ev-wrap">
          <div className="ev-main">
            <h2>About this night</h2>
            <p>{event.description}</p>

            <h2>What to expect</h2>
            <div className="ev-grid">
              {EXPECT.map((x) => (
                <div key={x.k}><h3>{x.k}</h3><p>{x.v}</p></div>
              ))}
            </div>

            <h2>The details</h2>
            <ul className="ev-facts">
              <li><b>Date</b><span>{longDate(event.date)}</span></li>
              <li><b>Time</b><span>{event.time}</span></li>
              <li><b>Venue</b><span>{event.venue}</span></li>
              <li><b>Music</b><span>Reggaeton · Dembow · Latin hits</span></li>
              <li><b>Entry</b><span>18+ · ID required</span></li>
            </ul>
          </div>

          <aside className="ev-buy">
            {event.image_url && <img className="po" src={event.image_url} alt={event.title} />}
            <div className="bd">
              {event.price_from && (
                <div className="ev-price">Tickets from<b>{event.price_from}</b>{event.price_door ? `Door ${event.price_door}` : ""}</div>
              )}
              {soldOut ? (
                <span className="ev-cta off">Sold out</span>
              ) : event.ticket_url ? (
                <a className="ev-cta" href={event.ticket_url} target="_blank" rel="noopener noreferrer" onClick={() => trackTicketClick(event.title, event.ticket_url)}>Get tickets</a>
              ) : (
                <span className="ev-cta off">Tickets soon</span>
              )}
              <p className="ev-note">18+ · ID required · {soldOut ? "Sold out" : "Limited capacity"}</p>
            </div>
          </aside>

          <div className="ev-back">
            <a href="/events">← All events</a>
            <a href="/">Home</a>
          </div>
        </div>
      </main>

      <div className="corner">{event.city} · <b>NL</b></div>
      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>
    </div>
  );
};

export default SingleEventPageKargo;
