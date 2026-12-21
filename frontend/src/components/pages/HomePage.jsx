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

export const HomePage = () => {
  const rootRef = useRef(null);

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
    const done = () => {
      if (!intro || intro.classList.contains("out")) return;
      intro.classList.add("out");
      try { sessionStorage.bd_intro = "1"; } catch (e) {}
      body.classList.remove("pre");
      home && home.classList.add("enter");
      timers.push(setTimeout(() => { if (iv) try { iv.pause(); } catch (_) {} }, 1000));
    };
    let seen = false;
    try { seen = sessionStorage.bd_intro === "1"; } catch (e) {}
    if (seen || reduce) {
      if (intro) intro.classList.add("out");
      body.classList.remove("pre");
      home && home.classList.add("enter");
      if (iv) try { iv.pause(); } catch (_) {}
    } else if (intro) {
      let started = false;
      const go = () => {
        if (started) return;
        started = true;
        intro.classList.add("run");
        timers.push(setTimeout(done, 3900));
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
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => {
          const p = e.target, pv = p.querySelector(".pv");
          if (!pv) return;
          if (e.isIntersecting) { if (!pv.src && pv.dataset.src) pv.src = pv.dataset.src; const pr = pv.play(); if (pr && pr.catch) pr.catch(() => {}); p.classList.add("play"); }
          else { p.classList.remove("play"); try { pv.pause(); } catch (_) {} }
        });
      }, { threshold: 0.5 });
      panels.forEach((p) => io.observe(p));
      cleanups.push(() => io.disconnect());
    }

    return () => {
      timers.forEach(clearTimeout);
      cleanups.forEach((fn) => fn());
      body.classList.remove("pre");
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* intro film + liquid-glass seal */}
      <div className="intro" id="intro">
        <div className="iv">
          <video id="iv" src="/kargo/promo.mp4" poster="/kargo/promo-poster.jpg" muted playsInline autoPlay />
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

      <div className="corner">Latin parties · NL · <b id="year">2027</b></div>
      <nav className="legal">
        <a href="/about">About</a><a href="/press">Press</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>
      </nav>
      <a className="owner" href="https://housedecoded.com" target="_blank" rel="noopener">Owned by <b>House Decoded</b></a>
    </div>
  );
};

export default HomePage;
