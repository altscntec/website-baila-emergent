import { useEffect, useMemo, useRef, useState } from "react";
import { eventUrgency } from "../../utils/helpers";
import { KargoTickets } from "./KargoTickets";
import "../../styles/kargo.css";

// Events agenda (Kargo v2). A draggable / auto-scrolling 3D rail of the real
// upcoming EVENTS (same data the rest of the site uses), category filters, and
// the liquid-glass "Tickets" overlay the nav pill opens. All ticket links go
// straight to the event's real Weeztix checkout.

const CAT_LABEL = { xl: "XL", club: "Club", summer: "Summer" };

// Presentation-only stylised card titles (plain data stays the source of truth
// for dates / links / posters). `em` is set in italic serif. New events fall
// back to the real title with its "// CITY" suffix dropped.
const DISPLAY = {
  "ijland-nye-dec31-2026": { pre: "Indoor Fest ", em: "NYE" },
  "rotterdam-reverse-nye-dec31-2026": { pre: "NYE ", em: "2027" },
  "denhaag-westwood-jan16-2027": { pre: "Westwood ", em: "Den Haag" },
  "amsterdam-supperclub-jan30-2027": { pre: "Supper", em: "club" },
  "rotterdam-maassilo-feb6-2027": { pre: "Año nuevo, ", em: "casa nueva" },
};

const fmtDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", day: "numeric", month: "short", year: "numeric",
});

const startOfToday = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const daysLeft = (dateStr) => Math.round((new Date(dateStr + "T00:00:00") - startOfToday()) / 864e5);
const shortVenue = (venue) => (venue || "").split(",")[0].trim();
const slugOf = (e) => e.customSlug || e.id;
const displayName = (e) => DISPLAY[e.id] || { pre: (e.title || "").split("//")[0].trim(), em: "" };

export const EventsPageKargo = ({ events = [] }) => {
  const rootRef = useRef(null);
  const [filter, setFilter] = useState(""); // "" = all, else xl | club | summer
  // Date-based ticket urgency is client-only (null until mount) so the
  // prerendered HTML never bakes a stale "In N days" countdown.
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(new Date()); }, []);

  // Only upcoming nights (today onward), soonest first.
  const list = useMemo(
    () =>
      events
        .map((e) => ({ ...e, dl: daysLeft(e.date) }))
        .filter((e) => e.dl >= 0)
        .sort((a, b) => a.dl - b.dl),
    [events]
  );

  // ----- clock -----
  useEffect(() => {
    const clock = rootRef.current?.querySelector("#clock");
    if (!clock) return;
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Europe/Amsterdam" });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  // ----- keep every agenda title on ONE line: shrink only the ones that
  // would wrap (short names stay at the full display size). -----
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const MIN = 22; // never go smaller than this
    const fit = () => {
      root.querySelectorAll(".ttl").forEach((el) => {
        el.style.whiteSpace = "nowrap";
        el.style.fontSize = ""; // reset to the CSS base before measuring
        const base = parseFloat(getComputedStyle(el).fontSize) || 40;
        const avail = el.clientWidth;
        const full = el.scrollWidth;
        if (avail > 0 && full > avail) {
          el.style.fontSize = Math.max(MIN, (base * avail) / full).toFixed(2) + "px";
        }
      });
    };
    fit();
    window.addEventListener("resize", fit);
    // Web fonts can land after first paint and change the measured width.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, [list, now, filter]);

  // ----- the rail: drag / wheel / idle drift, seamless loop, 3D curve -----
  useEffect(() => {
    const root = rootRef.current;
    const wrap = root?.querySelector("#events");
    const rail = root?.querySelector("#rail");
    const hint = root?.querySelector("#hint");
    if (!wrap || !rail || list.length === 0) return;
    // Mobile shows a plain vertical stack (CSS); skip the drag / 3D / loop
    // rig so it never hijacks native vertical scrolling.
    if (window.innerWidth <= 760) return;

    const n = list.length;
    const children = () => [...rail.children];
    const orig = children().slice(0, n); // first set; the next two are the loop clones
    let x = 0, vx = 0, drag = false, sx = 0, lx = 0, loopW = 0, raf = 0;

    const measure = () => {
      const first = orig[0], last = orig[n - 1];
      if (first && last) loopW = last.offsetLeft + last.offsetWidth + 16 - first.offsetLeft;
    };
    measure();
    window.addEventListener("resize", measure);

    const curve = () => {
      if (window.innerWidth <= 760) { children().forEach((c) => { c.style.transform = ""; c.style.zIndex = ""; }); return; }
      const mid = window.innerWidth / 2;
      children().forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = (r.left + r.width / 2 - mid) / window.innerWidth;
        const ry = Math.max(-28, Math.min(28, -d * 34));
        const tz = -Math.abs(d) * 220;
        c.style.transform = `rotateY(${ry.toFixed(2)}deg) translateZ(${tz.toFixed(1)}px)`;
        c.style.zIndex = String(100 - Math.round(Math.abs(d) * 100));
      });
    };
    const render = () => {
      if (x > 0) x -= loopW;
      if (x < -loopW) x += loopW;
      rail.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      curve();
    };

    const onDown = (e) => {
      if (e.button && e.button !== 0) return;
      if (e.target.closest(".nav,.filters,.tix,.owner")) return;
      drag = true; sx = e.clientX; lx = e.clientX; vx = 0; rail.classList.add("drag");
    };
    const onMove = (e) => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; x += dx; vx = dx; render(); };
    const onUp = (e) => {
      if (!drag) return;
      drag = false; rail.classList.remove("drag");
      if (Math.abs(e.clientX - sx) > 6) { rail.dataset.moved = "1"; setTimeout(() => delete rail.dataset.moved, 80); }
    };
    const onDragStart = (e) => e.preventDefault();
    const onClickCapture = (e) => { if (rail.dataset.moved) { e.preventDefault(); e.stopPropagation(); } };
    const onWheel = (e) => {
      x -= (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 1.1;
      vx = 0; render();
      if (hint) hint.classList.add("hide");
    };

    wrap.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    rail.addEventListener("dragstart", onDragStart);
    rail.addEventListener("click", onClickCapture, true);
    window.addEventListener("wheel", onWheel, { passive: true });

    const loop = () => {
      if (!drag) {
        if (Math.abs(vx) > 0.05) { x += vx; vx *= 0.94; render(); }
        else { x -= 0.35; render(); }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const hintT = setTimeout(() => hint && hint.classList.add("hide"), 4000);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hintT);
      window.removeEventListener("resize", measure);
      wrap.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      rail.removeEventListener("dragstart", onDragStart);
      rail.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("wheel", onWheel);
    };
  }, [list]);

  // Open a Weeztix checkout (unless a drag just happened).
  const buy = (url) => (e) => {
    e.preventDefault(); e.stopPropagation();
    if (rootRef.current?.querySelector("#rail")?.dataset.moved) return;
    window.open(url, "_blank", "noopener");
  };

  // One agenda card (rendered three times for the seamless loop). A plain render
  // function (not a nested component) so the card DOM stays stable across
  // re-renders and the rail's measured nodes / transforms don't get torn down.
  const renderCard = (e, i, pass) => {
    const cat = e.category || "club";
    const nm = displayName(e);
    const on = !filter || cat === filter;

    // Standardised ticket urgency (shared helper). Client-only via `now`.
    const urg = now ? eventUrgency(e, now) : null;
    const soldOut = e.sold_out || urg?.soldOut;
    const flag = urg ? urg.corner || urg.countdown : null; // "TONIGHT" | "Tomorrow" | "This Friday" | "In N days"
    const tonight = urg?.corner === "TONIGHT";
    // Keep the kargo-minimal "Tickets" label unless urgency bumps the CTA.
    const ctaText = urg && urg.cta !== "Get Tickets" && urg.cta !== "Sold Out" ? urg.cta : "Tickets";

    return (
      <a
        key={`${pass}-${e.id}`}
        className={`card ev soon${on ? " on" : ""}${flag ? " has-flag" : ""}`}
        data-cat={cat}
        data-pass={pass}
        href={`/events/${slugOf(e)}`}
        aria-disabled={soldOut || !e.ticket_url ? "true" : undefined}
      >
        <div className="ph">
          <img src={`/kargo/tex-${cat}.webp`} alt="" />
          {e.image_url && <img className="poster" src={e.image_url} onError={(ev) => ev.currentTarget.remove()} alt="" />}
        </div>
        {flag && !soldOut && <span className={`uflag${tonight ? " hot" : ""}`}>{tonight && <b />}{flag}</span>}
        <span className="idx">{String(i + 1).padStart(2, "0")}</span>
        <span className="cat">{CAT_LABEL[cat] || "Club"} · {e.city}</span>
        <div className="info">
          <span className="date">{fmtDate.format(new Date(e.date + "T12:00:00"))}</span>
          <p className="ttl">{nm.pre}{nm.em && <i>{nm.em}</i>}</p>
          <span className="venue">{shortVenue(e.venue)} · {e.time}</span>
          {soldOut ? (
            <span className="cta off">Sold out<i /></span>
          ) : e.ticket_url ? (
            <span className="cta" data-href={e.ticket_url} onClick={buy(e.ticket_url)}>{ctaText}<i /></span>
          ) : (
            <span className="cta off">Tickets soon<i /></span>
          )}
        </div>
      </a>
    );
  };

  return (
    <div ref={rootRef}>
      {/* Crawler / screen-reader page heading + intro. The agenda itself is a
          draggable 3D rail with no room for a printed H1, so the real heading
          and the upcoming-nights list live here for search engines and
          assistive tech. */}
      <header className="sr-only">
        <h1>Upcoming Baila Dembow events — Latin parties across the Netherlands</h1>
        <p>
          Baila Dembow runs reggaeton, dembow, salsa and bachata nights across the Netherlands. Tickets are sold in rounds,
          so the earliest tickets are the cheapest and the price climbs as each night gets closer — our recent editions sold
          out before the door. Upcoming nights:
        </p>
        <ul>
          {list.map((e) => (
            <li key={e.id}>
              <a href={`/events/${slugOf(e)}`}>
                {(e.title || "").split("//")[0].trim()} — {e.city}, {shortVenue(e.venue)}, {fmtDate.format(new Date(e.date + "T12:00:00"))}, {e.time}
              </a>
              {e.ticket_url && <> · <a href={e.ticket_url}>tickets</a></>}
            </li>
          ))}
        </ul>
      </header>

      {/* tickets pill + liquid-glass overlay (shared) */}
      <KargoTickets events={events} />

      {/* mid-height nav (Upcoming events active) */}
      <nav className="nav">
        <a className="n1" href="/archive">Archive<small id="clock">--:-- --</small></a>
        <a className="n2 active" href="/events" aria-current="page">Upcoming events</a>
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

      <main className="events rail-wrap" id="events" data-cat={filter || undefined}>
        <div className="rail" id="rail">
          {/* original + two clone passes = seamless infinite loop */}
          {[0, 1, 2].map((pass) => list.map((e, i) => renderCard(e, i, pass)))}
        </div>
      </main>

      <div className="filters" id="filters">
        <button className={`all${filter === "" ? " active" : ""}`} type="button" onClick={() => setFilter("")}><i />All</button>
        <button className={`xl${filter === "xl" ? " active" : ""}`} type="button" onClick={() => setFilter("xl")}><i />XL events</button>
        <button className={`club${filter === "club" ? " active" : ""}`} type="button" onClick={() => setFilter("club")}><i />Club</button>
        <button className={`summer${filter === "summer" ? " active" : ""}`} type="button" onClick={() => setFilter("summer")}><i />Summer</button>
      </div>

      <div className="corner">Upcoming · 2026 – 2027</div>
      <div className="hint" id="hint">Drag · scroll</div>

      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>
    </div>
  );
};

export default EventsPageKargo;
