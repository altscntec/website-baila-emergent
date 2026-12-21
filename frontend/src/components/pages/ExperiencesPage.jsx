import { useEffect, useRef } from "react";
import "../../styles/kargo.css";

// Experiences (Kargo v2) — our three signature formats, one showcase card each.
// Each card lazy-loads a muted "film" that plays on hover (pointer) or tap
// (touch) — nothing auto-plays. A per-card sound toggle unmutes one at a time.
// Halloween + Casita clips live in /public/kargo; the Live Tribute film and the
// hero still come from the production CDN (already live, shared with the old site).
const SECTIONS = [
  {
    id: "halloween",
    no: "01 / 03",
    kicker: "The Latin Halloween · Amsterdam",
    title: ["The Latin ", "Halloween"],
    lead:
      "Our biggest night of the year. Four years running, 1500+ people, and the one night Amsterdam genuinely dresses up for. On 31 October, IJLAND becomes a haunted club — two areas, a cash prize for the best costume, and reggaeton, dembow and Latin hits until 05:00.",
    meta: ["Costume contest", "Full club transformation", "2 areas", "CO₂ & confetti", "18+"],
    poster: "/kargo/exp-halloween.jpg",
    src: "/kargo/exp-halloween.mp4",
    badge: "Sold out · 2026",
    cta: { label: "Sign up for 2027", href: "/contact" },
    alt: false,
  },
  {
    id: "casita",
    no: "02 / 03",
    kicker: "Casa de Baila Dembow",
    title: ["La ", "Casita"],
    lead:
      "A full-scale house that turns any venue into a Latin American street party — orange-and-red archways, festoon lights, flags overhead and the Baila Dembow neon glowing over the booth. Everyone gets a straw hat. And yes, there's a plastic chair hanging from the ceiling. If you know, you know.",
    meta: ["Look-alike competitions", "DJs inside the set", "Themed editions", "Straw hats for all"],
    poster: "/kargo/exp-casita.jpg",
    src: "/kargo/exp-casita.mp4",
    cta: { label: "See upcoming events", href: "/events" },
    alt: true,
  },
  {
    id: "live-tribute",
    no: "03 / 03",
    kicker: "Live Tribute Shows",
    title: ["Live ", "Tribute"],
    lead:
      "Some nights aren't club nights. A full band brings the legends of Latin music back to the stage — Juan Luis Guerra, the merengue kings, the bachata classics, the salsa heavyweights — real instruments, real horns, real soul. Then the venue flips: our resident DJs take over and it becomes a full Baila Dembow XL until sunrise.",
    meta: ["Live band", "Real horns", "DJs till sunrise", "Merengue · Bachata · Salsa"],
    poster: "https://bailadembow.com/images/liveshow/liveshow-1.jpg",
    src: "https://bailadembow.com/videos/liveshow-1.mp4",
    cta: { label: "See upcoming events", href: "/events" },
    alt: false,
  },
];

export const ExperiencesPage = () => {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cleanups = [];

    // ---------- clock (Amsterdam) in the nav ----------
    const clock = root.querySelector("#clock");
    const fmt = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Europe/Amsterdam",
    });
    const tick = () => { if (clock) clock.textContent = fmt.format(new Date()); };
    tick();
    const clockInt = setInterval(tick, 15000);
    cleanups.push(() => clearInterval(clockInt));

    // ---------- showcase films: hover / tap to play, per-card sound toggle ----------
    const figs = [...root.querySelectorAll(".xvid")];
    const hover = window.matchMedia("(hover:hover)").matches;
    const allVids = () => figs.map((f) => f.querySelector(".xv")).filter(Boolean);
    const ensureSrc = (v) => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
    const resetBtn = (b) => {
      if (!b) return;
      b.classList.remove("on");
      const t = b.querySelector("b");
      if (t) t.textContent = "Sound on";
      b.setAttribute("aria-label", "Turn sound on");
    };

    figs.forEach((fig) => {
      const v = fig.querySelector(".xv");
      const btn = fig.querySelector(".xmute");
      if (!v) return;

      if (hover) {
        // pointer: play a muted preview while hovering; pause on leave unless its
        // sound has been turned on (then it keeps playing).
        const enter = () => { ensureSrc(v); const p = v.play(); if (p && p.catch) p.catch(() => {}); };
        const leave = () => { if (v.muted) { try { v.pause(); } catch (_) {} } };
        fig.addEventListener("mouseenter", enter);
        fig.addEventListener("mouseleave", leave);
        cleanups.push(() => { fig.removeEventListener("mouseenter", enter); fig.removeEventListener("mouseleave", leave); });
      } else {
        // touch: tap the card to play its (muted) film, tap again to pause.
        const toggle = (e) => {
          if (e.target.closest(".xmute")) return; // the sound button handles itself
          ensureSrc(v);
          if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
          else if (v.muted) { try { v.pause(); } catch (_) {} }
        };
        fig.addEventListener("click", toggle);
        cleanups.push(() => fig.removeEventListener("click", toggle));
      }

      if (btn) {
        const onBtn = (e) => {
          e.stopPropagation();
          if (v.muted) {
            // unmute this one, mute + reset every other
            allVids().forEach((o) => { if (o !== v) o.muted = true; });
            figs.forEach((f) => { const b = f.querySelector(".xmute"); if (b !== btn) resetBtn(b); });
            ensureSrc(v);
            v.muted = false;
            const p = v.play(); if (p && p.catch) p.catch(() => {});
            btn.classList.add("on");
            const t = btn.querySelector("b"); if (t) t.textContent = "Mute";
            btn.setAttribute("aria-label", "Mute");
          } else {
            v.muted = true;
            resetBtn(btn);
          }
        };
        btn.addEventListener("click", onBtn);
        cleanups.push(() => btn.removeEventListener("click", onBtn));
      }
    });

    return () => { cleanups.forEach((fn) => fn()); };
  }, []);

  return (
    <div ref={rootRef}>
      {/* tickets pill */}
      <a className="tix" href="/events" id="tix"><b />Tickets<i /></a>

      {/* mid-height nav (Experiences active) */}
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
        <a className="n4 active" href="/experiences" aria-current="page">Experiences</a>
        <a className="n5" href="/contact">Contact<small>Perreo para el mundo</small></a>
      </nav>

      <main className="exp" id="exp">
        <section className="xhero">
          <div className="bg">
            <img src="https://bailadembow.com/images/halloween/hw-crowd-hero.jpg" alt="" loading="lazy" />
          </div>
          <span className="xk">Our signature</span>
          <h1>Experiences.</h1>
          <p>
            On top of our regular nights, three signature experiences we build from the ground up — a
            haunted festival the whole city dresses up for, a Latin street party under one roof, and a
            live tribute to the legends who shaped the sound.
          </p>
        </section>

        {SECTIONS.map((s) => (
          <section className={`xsec${s.alt ? " alt" : ""}`} id={s.id} key={s.id}>
            <div className="in">
              <div className="no">{s.no}</div>
              <span className="xk">{s.kicker}</span>
              <h2>{s.title[0]}<i>{s.title[1]}</i></h2>
              <p className="lead">{s.lead}</p>
              <div className="xmeta">{s.meta.map((m) => <span key={m}>{m}</span>)}</div>
              <div className="xrow">
                {s.badge && <span className="badge"><b />{s.badge}</span>}
                <a className="xcta" href={s.cta.href}>{s.cta.label}<i /></a>
              </div>
            </div>
            <figure className="xvid">
              <span className="xk-film">The film</span>
              <video className="xv" muted loop playsInline preload="none" poster={s.poster} data-src={s.src} />
              <button className="xmute" type="button" aria-label="Turn sound on"><b>Sound on</b></button>
            </figure>
          </section>
        ))}

        <section className="xend">
          <p>Two experiences. One night. <i>The roots and the future, back to back.</i></p>
          <a className="xcta" href="/events">See upcoming events<i /></a>
        </section>
      </main>

      <div className="corner">Experiences · <b>NL</b></div>
      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>
    </div>
  );
};

export default ExperiencesPage;
