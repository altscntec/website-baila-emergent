import { useEffect, useRef } from "react";
import "../../styles/kargo.css";

// Five vertical category strips (XL events / Club nights / Summer).
// Each lazy-loads a muted promo clip that plays on hover (pointer) or while
// on-screen (touch). Textures + clips live in /public/kargo.
const PANELS = [
  { cat: "xl", tex: "/kargo/tex-xl.webp", src: "/kargo/promo-1.mp4", tag: "XL events", flip: false },
  { cat: "club", tex: "/kargo/tex-club.webp", src: "/kargo/promo-2.mp4", tag: "Club nights", flip: false },
  { cat: "summer", tex: "/kargo/tex-summer.webp", src: "/kargo/promo-3.mp4", tag: "Summer", flip: false },
  { cat: "club", tex: "/kargo/tex-club.webp", src: "/kargo/promo-4.mp4", tag: "Club nights", flip: true },
  { cat: "xl", tex: "/kargo/tex-xl.webp", src: "/kargo/promo-5.mp4", tag: "XL events", flip: true },
];

// Clean agenda title for the text list ("INDOOR FEST NYE // AMSTERDAM" -> "Indoor Fest NYE").
const cleanTitle = (t) => (t || "").split("//")[0].trim();
const longDate = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d, 12).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

export const HomePage = ({ events = [] }) => {
  const rootRef = useRef(null);

  // Upcoming nights, soonest first — reused as the crawlable text list below the
  // splash (same data the agenda uses; no new copy invented here).
  const upcoming = [...events]
    .filter((e) => {
      const n = new Date();
      return e.date >= `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  // Fade the splash nav once the visitor scrolls into the content below (same
  // body.scrolled hook the Contact / doc pages use).
  useEffect(() => {
    const sc = rootRef.current; // the .homedoc scroller itself
    if (!sc) return;
    const onScroll = () => document.body.classList.toggle("scrolled", sc.scrollTop > 140);
    sc.addEventListener("scroll", onScroll, { passive: true });
    return () => { sc.removeEventListener("scroll", onScroll); document.body.classList.remove("scrolled"); };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const body = document.body;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = [];
    const cleanups = [];

    body.classList.add("pre");

    // ---------- clock (Amsterdam) + year ----------
    const clock = root.querySelector("#clock");
    const yearEl = root.querySelector("#year");
    const fmt = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Europe/Amsterdam",
    });
    const tick = () => { if (clock) clock.textContent = fmt.format(new Date()); };
    tick();
    const clockInt = setInterval(tick, 15000);
    cleanups.push(() => clearInterval(clockInt));
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // ---------- intro film, then the strips drop in ----------
    const home = root.querySelector(".home");
    const intro = root.querySelector("#intro");
    const iv = root.querySelector("#iv");
    // The intro film plays on the first visit, then at most once per 24h
    // (not once per browser session). Tracked by a timestamp in localStorage.
    const INTRO_KEY = "bd_intro_ts";
    const DAY = 24 * 60 * 60 * 1000;
    let lastSeen = 0;
    try { lastSeen = Number(localStorage.getItem(INTRO_KEY)) || 0; } catch (e) {}
    const showIntro = !reduce && Date.now() - lastSeen >= DAY;
    const done = () => {
      if (!intro || intro.classList.contains("out")) return;
      intro.classList.add("out");
      // Mark "seen" on completion (not at start) so the 24h window resets only
      // after it actually played — and so React StrictMode's double-mount in dev
      // doesn't gate the intro off on the second invocation.
      try { localStorage.setItem(INTRO_KEY, String(Date.now())); } catch (e) {}
      body.classList.remove("pre");
      home && home.classList.add("enter");
      timers.push(setTimeout(() => { if (iv) try { iv.pause(); } catch (_) {} }, 1000));
    };
    if (!showIntro) {
      if (intro) intro.classList.add("out");
      body.classList.remove("pre");
      home && home.classList.add("enter");
    } else if (intro) {
      if (iv) iv.src = "/kargo/promo.mp4"; // only load the film when it will actually play
      let started = false;
      const go = () => {
        if (started) return;
        started = true;
        intro.classList.add("run");
        timers.push(setTimeout(done, 6000)); // 6-second intro
      };
      if (iv) {
        iv.addEventListener("playing", go, { once: true });
        iv.play && iv.play().catch(() => {});
      }
      timers.push(setTimeout(go, 900));
      intro.addEventListener("click", done);
      const onKey = () => done();
      window.addEventListener("keydown", onKey, { once: true });
      cleanups.push(() => { intro.removeEventListener("click", done); window.removeEventListener("keydown", onKey); });
    }

    // ---------- parallax drift on the strip images ----------
    const panels = [...root.querySelectorAll(".home .panel")];
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const onMove = (e) => { tx = e.clientX / window.innerWidth - 0.5; ty = e.clientY / window.innerHeight - 0.5; };
    if (!reduce) {
      window.addEventListener("mousemove", onMove);
      cleanups.push(() => window.removeEventListener("mousemove", onMove));
      const loop = () => {
        cx += (tx - cx) * 0.04; cy += (ty - cy) * 0.04;
        panels.forEach((p, i) => {
          const img = p.querySelector("img");
          if (!img) return;
          const d = i - (panels.length - 1) / 2;
          const flip = p.dataset.flip === "1" ? "scaleX(-1) " : "";
          img.style.transform = `${flip}translate3d(${(cx * 18 * (1 + Math.abs(d) * 0.3)).toFixed(2)}px,${(cy * 14).toFixed(2)}px,0)`;
        });
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      cleanups.push(() => cancelAnimationFrame(raf));
    }

    // ---------- hover reveal (pointer) / autoplay on-screen (touch) ----------
    if (window.matchMedia("(hover:hover)").matches) {
      panels.forEach((p) => {
        const pv = p.querySelector(".pv");
        if (!pv) return;
        const enter = () => { if (!pv.src) pv.src = pv.dataset.src; pv.play().catch(() => {}); p.classList.add("play"); };
        const leave = () => { p.classList.remove("play"); timers.push(setTimeout(() => { if (!p.classList.contains("play")) pv.pause(); }, 1100)); };
        p.addEventListener("mouseenter", enter);
        p.addEventListener("mouseleave", leave);
        cleanups.push(() => { p.removeEventListener("mouseenter", enter); p.removeEventListener("mouseleave", leave); });
      });
    } else {
      // touch devices (no hover): tap a strip to play its clip, tap again to stop.
      // Only one plays at a time — nothing auto-plays until the user touches it.
      const stopAll = () => panels.forEach((o) => {
        o.classList.remove("play");
        const ov = o.querySelector(".pv");
        if (ov) try { ov.pause(); } catch (_) {}
      });
      panels.forEach((p) => {
        const pv = p.querySelector(".pv");
        if (!pv) return;
        const toggle = () => {
          const wasPlaying = p.classList.contains("play");
          stopAll();
          if (!wasPlaying) {
            if (!pv.src && pv.dataset.src) pv.src = pv.dataset.src;
            const pr = pv.play(); if (pr && pr.catch) pr.catch(() => {});
            p.classList.add("play");
          }
        };
        p.addEventListener("click", toggle);
        cleanups.push(() => p.removeEventListener("click", toggle));
      });
    }

    return () => {
      timers.forEach(clearTimeout);
      cleanups.forEach((fn) => fn());
      body.classList.remove("pre");
    };
  }, []);

  return (
    <div ref={rootRef} className="homedoc">
      {/* intro film + liquid-glass seal */}
      <div className="intro" id="intro">
        <div className="iv">
          <video id="iv" poster="/kargo/promo-poster.jpg" muted playsInline preload="none" />
        </div>
        <div className="iseal" aria-hidden="true"><span className="iseal-shine" /></div>
        <span className="iskip">Enter</span>
        <i className="ibar" />
      </div>

      {/* tickets pill */}
      <a className="tix" href="/events" id="tix"><b />Tickets<i /></a>

      {/* mid-height nav */}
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

      {/* five vertical strips */}
      <div className="home" id="home">
        {PANELS.map((p, i) => (
          <div className="panel" data-cat={p.cat} data-flip={p.flip ? "1" : "0"} key={i}>
            <video className="pv" muted loop playsInline preload="none" data-src={p.src} />
            <img src={p.tex} alt="" style={p.flip ? { transform: "scaleX(-1)" } : undefined} />
            <span className="tag">{p.tag}</span>
          </div>
        ))}
      </div>

      {/* Crawlable content below the splash: real H1, the live agenda and the
          brand story, so search engines and AI tools read more than the nav.
          Scroll down past the panels to reach it. */}
      <section className="home-seo" id="agenda" aria-label="About Baila Dembow and upcoming events">
        <div className="hs-in">
          <p className="hs-k">Perreo para el mundo</p>
          <h1>Baila Dembow — Latin parties in Amsterdam, Rotterdam and across the Netherlands</h1>
          <p className="hs-lead">
            Baila Dembow is one of the leading Latin party brands in the Netherlands. Since 2018 we have
            thrown reggaeton, dembow, salsa and bachata nights for more than 25,000 people — from club
            takeovers to our XL editions and the sold-out Amsterdam Latin Halloween Festival.
          </p>

          <h2 className="hs-h2">Upcoming events</h2>
          {upcoming.length > 0 ? (
            <ul className="hs-events">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <a href={`/events/${e.customSlug || e.id}`}>
                    <span className="hs-date">{longDate(e.date)}</span>
                    <span className="hs-name">{cleanTitle(e.title)}</span>
                    <span className="hs-meta">{e.city} · {e.venue} · {e.time}</span>
                    {e.tagline && <span className="hs-tag">{e.tagline}</span>}
                  </a>
                  {e.ticket_url && (
                    <a className="hs-tix" href={e.ticket_url} target="_blank" rel="noopener noreferrer">Get tickets</a>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="hs-lead">No dates on sale right now — new nights are announced on <a href="https://www.instagram.com/baila.dembow/" target="_blank" rel="noopener noreferrer">Instagram</a> first. Check the <a href="/events">events page</a>.</p>
          )}

          <h2 className="hs-h2">Our signature experiences</h2>
          <p className="hs-lead">
            Beyond the regular club nights, three experiences we build from the ground up: <a href="/experiences">The Latin Halloween</a>,
            Amsterdam's biggest Latin Halloween party; <a href="/experiences/casita">La Casita</a>, a full Latin street-party set that
            takes over the room; and the <a href="/experiences/live-tribute">Live Tribute Shows</a>, where a live band honours the legends
            of Latin music before our resident DJs take over until sunrise.
          </p>
          <p className="hs-lead">
            Catch us in Amsterdam, Rotterdam, Den Haag, Groningen, Leiden and Eindhoven. Reggaeton, dembow and Latin Caribbean hits,
            every weekend across the Netherlands. Expect Bad Bunny, Karol G, El Alfa, Rauw Alejandro and Daddy Yankee alongside salsa,
            bachata and merengue, with live acts, dancers and full club production on the bigger nights.
          </p>

          <h2 className="hs-h2">Tickets &amp; entry</h2>
          <p className="hs-lead">
            Tickets are sold in rounds through Weeztix, so the earliest tickets are the cheapest and the price climbs as each night gets
            closer — booking early always gets the best price, and our recent editions sold out before the door. Every event is 18+ and a
            valid ID is required at the door. Tickets are non-refundable unless an event is cancelled or postponed; you can always pass a
            ticket on through TicketSwap. Always buy through the official ticket links on this site so you know your ticket is valid.
          </p>

          <div className="hs-cta">
            <a href="/events">See all upcoming events</a>
            <a href="/contact">Contact &amp; FAQ</a>
          </div>
        </div>
      </section>

      <div className="corner">Latin parties · NL · <b id="year">2027</b></div>
      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>
    </div>
  );
};

export default HomePage;
