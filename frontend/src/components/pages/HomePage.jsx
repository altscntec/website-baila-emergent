import { useEffect, useRef, useState } from "react";
import { eventUrgency } from "../../utils/helpers";
import { trackFormSubmission } from "../../utils/tracking";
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
const shortVenue = (v) => (v || "").split(",")[0].trim();
const longDate = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d, 12).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

// Signature experiences (same three the /experiences page covers).
const EXPERIENCES = [
  { href: "/experiences", img: "/images/halloween/halloween-3.jpg", k: "The Latin Halloween", d: "Amsterdam's biggest Latin Halloween party — one night, full production, every year." },
  { href: "/experiences/casita", img: "/images/casita/casita-crowd.jpg", k: "La Casita", d: "A full Latin street-party set — MCs, live percussion and confetti that takes over the room." },
  { href: "/experiences/live-tribute", img: "/images/liveshow/liveshow-1.jpg", k: "Live Tribute Shows", d: "A live band honours the legends of Latin music before the resident DJs take over until sunrise." },
];

// Real crowd photos for the archive marquee (all verified to exist on disk).
const ARCHIVE_PHOTOS = [
  "/images/halloween/hw-crowd-hero.jpg", "/images/casita/casita-confetti.jpg", "/images/halloween/hw-dance-3.jpg",
  "/images/liveshow/liveshow-2.jpg", "/images/halloween/halloween-12.jpg", "/images/casita/casita-girls.jpg",
  "/images/halloween/hw-dance-7.jpg", "/images/liveshow/liveshow-4.jpg", "/images/halloween/hw-crowd-1.jpg",
  "/images/casita/casita-crowd.jpg", "/images/halloween/hw-dance-10.jpg", "/images/liveshow/liveshow-6.jpg",
  "/images/halloween/halloween-9.jpg", "/images/halloween/hw-crowd-2.jpg",
];

// Aftermovies / live sets — real Baila Dembow YouTube uploads (same clips the
// /archive page uses). A click opens them in a lightbox; thumbnail is a frame
// grabbed from the clip, falling back to YouTube's default cover.
const AFTERMOVIES = [
  { id: "kRbBen_ATM8", ttl: "Live set", sub: "Mr Bailly · Latin & urban mix", date: "11 Nov 2026" },
  { id: "BqWAz5EcdKo", ttl: "Live DJ set — part 3", sub: "Amsterdam goes full perreo", date: "15 Oct 2026" },
  { id: "fD9fwrVa7Wk", ttl: "Best mix 2026", sub: "1 hour non-stop in the club", date: "12 Mar 2026" },
  { id: "OnSaVexDXOM", ttl: "Live DJ set 2026", sub: "Baile funk & urbano", date: "19 Aug 2026" },
  { id: "FFo6ebSIK24", ttl: "Perreo in Amsterdam", sub: "Bad Bunny, Feid & El Alfa", date: "28 Aug 2026" },
  { id: "wnHQetmyGHQ", ttl: "Live set — Summer", sub: "IJLAND ft DJ Bailly", date: "9 Jul 2025" },
];
// hq2.jpg = a frame grabbed from the middle of the clip (real crowd/stage shot),
// not the creator's designed cover (hqdefault.jpg) with the big branded font.
const ytThumb = (id) => `https://i.ytimg.com/vi/${id}/hq2.jpg`;

const SUBJECTS = ["Booking", "Collaboration", "Press", "Tickets", "Other"];
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const FAQ = [
  ["What is Baila Dembow?", "One of the leading Latin party series in the Netherlands: reggaeton, dembow and Latin Caribbean hits, from club takeovers to the XL editions at IJLAND and the annual Latin Halloween in Amsterdam."],
  ["Where do the parties happen?", "Amsterdam, Rotterdam, Den Haag, Groningen, Leiden, Eindhoven and beyond. The events section above has the next dates."],
  ["How much are tickets?", "Tickets start low for early birds and climb in tiers as the date comes closer. Booking early always gets the lowest price. Tickets are sold via Weeztix."],
  ["Are tickets refundable?", "No, except when an event is cancelled or postponed. You can resell on TicketSwap or pass your ticket on privately."],
  ["Minimum age and ID?", "18 unless stated otherwise for a specific event. ID is mandatory: no ID, no entry."],
  ["Door policy?", "No hats unless the venue says otherwise, no tracksuits or trainers, and no bags for men on the dancefloor."],
  ["Can I take photos and videos?", "Yes. By entering a Baila Dembow event you agree that the organiser can use photos and videos taken there for marketing."],
  ["What are the Live Tribute Shows?", "Special nights where live musicians pay tribute to Latin legends like Juan Luis Guerra and the salsa and merengue greats. After the live set the resident DJs take over until sunrise."],
  ["What is dembow?", "A high-energy genre from the Dominican Republic built on a fast, repetitive riddim. El Alfa and Rochy RD made it a global sound; it sits at the heart of every Baila Dembow party next to reggaeton."],
];

export const HomePage = ({ events = [] }) => {
  const rootRef = useRef(null);

  // One-page nav: the mid-height nav links scroll to in-page sections instead of
  // routing away (Bresh-style single page). Scrolls the .homedoc container.
  const goTo = (id) => (e) => {
    if (e) e.preventDefault();
    const sc = rootRef.current;
    const el = sc && sc.querySelector("#" + id);
    if (!sc || !el) return;
    const top = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 24;
    sc.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  };
  const toTop = (e) => { if (e) e.preventDefault(); rootRef.current?.scrollTo({ top: 0, behavior: "smooth" }); };

  // Mobile section menu (hamburger) + contact form state.
  const [menuOpen, setMenuOpen] = useState(false);
  const goToClose = (id) => (e) => { goTo(id)(e); setMenuOpen(false); };
  // Date-based ticket urgency is client-only (null until mount) so prerendered HTML has no stale countdown.
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(new Date()); }, []);

  // Aftermovie lightbox (YouTube). Locks nothing but closes on Escape.
  const [lbId, setLbId] = useState(null);
  useEffect(() => {
    if (!lbId) return;
    const onKey = (e) => { if (e.key === "Escape") setLbId(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lbId]);

  const [form, setForm] = useState({ name: "", email: "", subject: "Booking", message: "" });
  const [formMsg, setFormMsg] = useState("");
  const [sending, setSending] = useState(false);
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const onSubmit = async (e) => {
    e.preventDefault();
    const d = form;
    if (!d.name.trim() || !EMAIL_RE.test(d.email) || !d.message.trim()) {
      setFormMsg("Please fill in your name, a valid email and a message.");
      return;
    }
    setSending(true);
    setFormMsg("Sending…");
    try {
      const r = await fetch("https://formsubmit.co/ajax/altscantec@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: d.name, email: d.email, subject: d.subject, message: d.message,
          _subject: "Website contact — " + d.subject + " — " + d.name,
          _template: "table", _captcha: "false",
        }),
      });
      const out = await r.json().catch(() => ({}));
      if (r.ok && String(out.success) === "true") {
        setFormMsg("Sent. We reply within a few days.");
        setForm({ name: "", email: "", subject: "Booking", message: "" });
        trackFormSubmission({ email: d.email, name: d.name });
      } else {
        throw new Error(out.message || "send failed");
      }
    } catch {
      setFormMsg("Could not send. Email us at ask@housedecoded.com instead.");
    }
    setSending(false);
  };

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

      {/* one-page sticky menu (appears once scrolled past the splash) */}
      <div className={`onepage-bar${menuOpen ? " menu-open" : ""}`}>
        <a className="opb-logo" href="/" onClick={toTop} aria-label="Baila Dembow — top">
          <img src="/kargo/logo-white.png" alt="Baila Dembow" />
        </a>
        <nav className="opb-links" aria-label="Sections">
          <a href="#events" onClick={goTo("events")}>Events</a>
          <a href="#experiences" onClick={goTo("experiences")}>Experiences</a>
          <a href="#archive" onClick={goTo("archive")}>Archive</a>
          <a href="#contact" onClick={goTo("contact")}>Contact</a>
        </nav>
        <div className="opb-right">
          <a className="opb-tix" href="/events">Tickets</a>
          <button
            className="opb-burger"
            type="button"
            aria-label="Open sections menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>
        <nav className="opb-drop" aria-label="Sections">
          <a href="#events" onClick={goToClose("events")}>Events</a>
          <a href="#experiences" onClick={goToClose("experiences")}>Experiences</a>
          <a href="#archive" onClick={goToClose("archive")}>Archive</a>
          <a href="#contact" onClick={goToClose("contact")}>Contact</a>
        </nav>
      </div>

      {/* mid-height nav */}
      <nav className="nav">
        <a className="n1" href="#archive" onClick={goTo("archive")}>Archive<small id="clock">--:-- --</small></a>
        <a className="n2" href="#events" onClick={goTo("events")}>Upcoming events</a>
        <div className="brand">
          <a className="logo" href="/" onClick={toTop} aria-label="Baila Dembow">
            <img src="/kargo/logo-white.png" alt="Baila Dembow" />
            <span className="sh" aria-hidden="true" />
          </a>
          <div className="gw"><span>Reggaeton</span><i /><span>Dembow</span><i /><span>Latin hits</span></div>
        </div>
        <a className="n4" href="#experiences" onClick={goTo("experiences")}>Experiences</a>
        <a className="n5" href="#contact" onClick={goTo("contact")}>Contact<small>Perreo para el mundo</small></a>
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

      {/* full-bleed party film between the splash and the story */}
      <section className="home-film" aria-hidden="true">
        <video src="/videos/hero-background.mp4" muted loop playsInline autoPlay preload="auto" />
      </section>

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

          {/* EVENTS — visual cards (same live data, scroll-friendly) */}
          <h2 className="hs-h2" id="events">Upcoming events</h2>
          {upcoming.length > 0 ? (
            <div className="ev-cards">
              {upcoming.map((e) => {
                const cat = e.category || "club";
                const slug = e.customSlug || e.id;
                const urg = now ? eventUrgency(e, now) : null;
                const soldOut = e.sold_out || urg?.soldOut;
                const flag = urg ? urg.corner || urg.countdown : null;
                const cta = urg && urg.cta && urg.cta !== "Get Tickets" && urg.cta !== "Sold Out" ? urg.cta : "Get tickets";
                return (
                  <article className="ev-card" key={e.id} data-cat={cat}>
                    <a className="ev-ph" href={`/events/${slug}`} aria-label={cleanTitle(e.title)}>
                      <img className="ev-tex" src={`/kargo/tex-${cat}.webp`} alt="" />
                      {e.image_url && <img className="ev-poster" src={e.image_url} alt="" loading="lazy" onError={(ev) => ev.currentTarget.remove()} />}
                      {flag && !soldOut && <span className="ev-flag">{flag}</span>}
                      {soldOut && <span className="ev-flag off">Sold out</span>}
                    </a>
                    <div className="ev-body">
                      <span className="ev-date">{longDate(e.date)}</span>
                      <a className="ev-name" href={`/events/${slug}`}>{cleanTitle(e.title)}</a>
                      <span className="ev-meta">{e.city} · {shortVenue(e.venue)} · {e.time}</span>
                      {e.tagline && <span className="ev-tag">{e.tagline}</span>}
                      {soldOut ? (
                        <span className="ev-cta off">Sold out</span>
                      ) : e.ticket_url ? (
                        <a className="ev-cta" href={e.ticket_url} target="_blank" rel="noopener noreferrer">{cta}<i /></a>
                      ) : (
                        <span className="ev-cta off">Tickets soon</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="hs-lead">No dates on sale right now — new nights are announced on <a href="https://www.instagram.com/baila.dembow/" target="_blank" rel="noopener noreferrer">Instagram</a> first. Check the <a href="/events">events page</a>.</p>
          )}

          {/* EXPERIENCES — three cards */}
          <h2 className="hs-h2" id="experiences">Our signature experiences</h2>
          <div className="exp-cards">
            {EXPERIENCES.map((x) => (
              <a className="exp-card" href={x.href} key={x.k}>
                <div className="exp-ph"><img src={x.img} alt="" loading="lazy" /></div>
                <div className="exp-body">
                  <span className="exp-k">{x.k}</span>
                  <span className="exp-d">{x.d}</span>
                  <span className="exp-go">Discover<i /></span>
                </div>
              </a>
            ))}
          </div>
          <p className="hs-lead">
            Catch us in Amsterdam, Rotterdam, Den Haag, Groningen, Leiden and Eindhoven. Reggaeton, dembow and Latin Caribbean hits,
            every weekend across the Netherlands — with live acts, dancers and full club production on the bigger nights.
          </p>

          {/* ARCHIVE — aftermovie videos + real photo marquee */}
          <h2 className="hs-h2" id="archive">Aftermovies &amp; photos</h2>
          <p className="hs-lead">Full live sets from the club floor and the XL nights. Tap a clip to watch — more on <a href="https://www.youtube.com/@baila.dembow" target="_blank" rel="noopener noreferrer">YouTube</a>.</p>
          <div className="arc-vids">
            {AFTERMOVIES.map((v) => (
              <button
                type="button"
                className="arc-vid"
                key={v.id}
                onClick={() => setLbId(v.id)}
                aria-label={`Play aftermovie: ${v.ttl} — ${v.sub}`}
              >
                <span className="arc-vid-ph">
                  <img
                    src={ytThumb(v.id)}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget;
                      // Try the other in-video frames first (hq1/hq3), only then
                      // fall back to the designed cover as a last resort.
                      const next = { hq2: "hq1", hq1: "hq3", hq3: "hqdefault" };
                      const cur = (img.src.match(/\/(hq2|hq1|hq3)\.jpg/) || [])[1];
                      if (cur && next[cur]) img.src = `https://i.ytimg.com/vi/${v.id}/${next[cur]}.jpg`;
                    }}
                  />
                  <span className="arc-vid-play" aria-hidden="true" />
                </span>
                <span className="arc-vid-meta">
                  <span className="arc-vid-date">{v.date}</span>
                  <span className="arc-vid-ttl">{v.ttl}</span>
                  <span className="arc-vid-sub">{v.sub}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="hs-lead hs-lead--sm">And every night gets photographed — a few from the last editions, see them all in <a href="/moments">Moments</a>.</p>
          <div className="arc-marquee" aria-hidden="true">
            <div className="arc-track">
              {[...ARCHIVE_PHOTOS, ...ARCHIVE_PHOTOS].map((src, i) => (
                <div className="arc-ph" key={i}><img src={src} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /></div>
              ))}
            </div>
          </div>
          <div className="hs-cta">
            <a href="/moments">Open Moments archive</a>
            <a href="https://www.instagram.com/baila.dembow/" target="_blank" rel="noopener noreferrer">Instagram</a>
          </div>

          {/* CONTACT — info + form + FAQ (no FAQPage schema here; that stays on /contact) */}
          <h2 className="hs-h2" id="contact">Contact &amp; FAQ</h2>
          <p className="hs-lead">
            Tickets are sold in rounds through Weeztix, so the earliest are the cheapest and the price climbs as each night gets closer.
            Every event is 18+ and a valid ID is required. Tickets are non-refundable unless an event is cancelled or postponed; you can
            always pass a ticket on through TicketSwap.
          </p>
          <p className="hs-lead">
            Booking, press or a collaboration? Write to us below, or email <a href="mailto:ask@housedecoded.com">ask@housedecoded.com</a>.
            {" "}Follow on <a href="https://www.instagram.com/baila.dembow/" target="_blank" rel="noopener noreferrer">Instagram</a>,
            {" "}<a href="https://www.tiktok.com/@baila.dembow" target="_blank" rel="noopener noreferrer">TikTok</a>,
            {" "}<a href="https://www.youtube.com/@baila.dembow" target="_blank" rel="noopener noreferrer">YouTube</a> and
            {" "}<a href="https://www.facebook.com/baila.dembow" target="_blank" rel="noopener noreferrer">Facebook</a>.
          </p>

          <form className="hs-form" onSubmit={onSubmit} noValidate>
            <div className="hsf-row">
              <label>Name
                <input type="text" autoComplete="name" value={form.name} onChange={setField("name")} required />
              </label>
              <label>Email
                <input type="email" autoComplete="email" value={form.email} onChange={setField("email")} required />
              </label>
            </div>
            <label>Subject
              <select value={form.subject} onChange={setField("subject")}>
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label>Message
              <textarea rows={4} value={form.message} onChange={setField("message")} required />
            </label>
            <button type="submit" disabled={sending}>Send<i /></button>
            <div className="hsf-msg" aria-live="polite">{formMsg}</div>
          </form>

          <div className="hs-faq">
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <div className="corner">Latin parties · NL · <b id="year">2027</b></div>
      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>

      {/* Aftermovie lightbox */}
      <div
        className={`arc-lb${lbId ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget) setLbId(null); }}
      >
        <button className="arc-lb-x" type="button" aria-label="Close" onClick={() => setLbId(null)}>Close</button>
        <div className="arc-lb-fr">
          {lbId && (
            <iframe
              title="Baila Dembow aftermovie"
              src={`https://www.youtube-nocookie.com/embed/${lbId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
