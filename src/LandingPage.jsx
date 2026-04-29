import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Syne:wght@400;700;800&family=JetBrains+Mono:wght@300;400&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { background: var(--bg); color: var(--text); font-family: 'Syne', sans-serif; overflow-x: hidden; transition: background 0.4s, color 0.4s; }

  :root {
    --bg: #0a0a0f; --bg2: #0f0f1a; --surface: #13131f; --border: rgba(255,255,255,0.07);
    --accent: #00f5a0; --accent2: #00c8ff; --text: #e8e8f0; --muted: #6b6b8a;
    --card: #16162a; --glow: rgba(0,245,160,0.15);
  }
  [data-theme="light"] {
    --bg: #f0f0f5; --bg2: #e8e8f0; --surface: #ffffff; --border: rgba(0,0,0,0.09);
    --accent: #008a5c; --accent2: #0072b5; --text: #0f0f1a; --muted: #6b6b8a;
    --card: #ffffff; --glow: rgba(0,138,92,0.1);
  }

  body::before {
    content: ''; position: fixed; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
    pointer-events: none; z-index: 0; opacity: 0.4;
  }

  nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 1.2rem 5vw; backdrop-filter: blur(20px); background: rgba(10,10,15,0.7); border-bottom: 1px solid var(--border); transition: background 0.4s; }
  [data-theme="light"] nav { background: rgba(240,240,245,0.8); }
  .nav-logo { font-family: 'Bebas Neue', sans-serif; font-size: 1.6rem; letter-spacing: 0.08em; color: var(--accent); }
  .nav-links { display: flex; gap: 2rem; list-style: none; }
  .nav-links a { font-size: 0.8rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); text-decoration: none; transition: color 0.2s; }
  .nav-links a:hover { color: var(--accent); }
  .theme-btn { background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 0.4rem 0.9rem; border-radius: 100px; font-family: 'Syne', sans-serif; font-size: 0.75rem; font-weight: 700; cursor: pointer; transition: all 0.2s; letter-spacing: 0.06em; }
  .theme-btn:hover { border-color: var(--accent); color: var(--accent); }
  .nav-right { display: flex; align-items: center; gap: 1.2rem; }
  .hamburger { display: none; flex-direction: column; gap: 5px; cursor: pointer; padding: 4px; }
  .hamburger span { display: block; width: 22px; height: 2px; background: var(--text); border-radius: 2px; transition: 0.3s; }

  #hero { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 8rem 5vw 4rem; position: relative; overflow: hidden; }
  .hero-grid { position: absolute; inset: 0; background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px); background-size: 60px 60px; mask-image: radial-gradient(ellipse 80% 60% at 50% 50%, black, transparent); }
  .hero-glow { position: absolute; width: 600px; height: 600px; background: radial-gradient(circle, var(--glow) 0%, transparent 70%); border-radius: 50%; top: 50%; left: 50%; transform: translate(-50%, -50%); pointer-events: none; }
  .hero-eyebrow { font-family: 'JetBrains Mono', monospace; font-size: 0.78rem; color: var(--accent); letter-spacing: 0.2em; text-transform: uppercase; margin-bottom: 1.5rem; opacity: 0; animation: fadeUp 0.8s 0.2s forwards; }
  .hero-eyebrow::before { content: '> '; }
  h1.hero-title { font-family: 'Bebas Neue', sans-serif; font-size: clamp(5rem, 18vw, 14rem); line-height: 0.9; letter-spacing: 0.02em; color: var(--text); position: relative; z-index: 1; opacity: 0; animation: fadeUp 0.9s 0.4s forwards; }
  h1.hero-title span { color: var(--accent); }
  .hero-tagline { font-size: clamp(0.9rem, 2vw, 1.2rem); color: var(--muted); font-weight: 400; letter-spacing: 0.25em; text-transform: uppercase; margin-top: 1.5rem; opacity: 0; animation: fadeUp 0.9s 0.6s forwards; }
  .hero-cta { margin-top: 3rem; opacity: 0; animation: fadeUp 0.9s 0.8s forwards; }
  .btn-primary { display: inline-block; padding: 0.9rem 2.5rem; background: var(--accent); color: #000; font-family: 'Syne', sans-serif; font-size: 0.82rem; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; text-decoration: none; border-radius: 2px; transition: transform 0.2s, box-shadow 0.2s; box-shadow: 0 0 30px var(--glow); border: none; cursor: pointer; }
  .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 8px 40px var(--glow); }

  .countdown-wrap { margin-top: 4rem; display: flex; gap: 1.5rem; flex-wrap: wrap; justify-content: center; opacity: 0; animation: fadeUp 0.9s 1s forwards; position: relative; z-index: 1; }
  .cd-block { display: flex; flex-direction: column; align-items: center; background: var(--card); border: 1px solid var(--border); border-radius: 4px; padding: 1.2rem 1.8rem; min-width: 90px; position: relative; overflow: hidden; }
  .cd-block::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, var(--accent), var(--accent2)); }
  .cd-num { font-family: 'Bebas Neue', sans-serif; font-size: 3rem; line-height: 1; color: var(--accent); }
  .cd-label { font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; color: var(--muted); letter-spacing: 0.15em; text-transform: uppercase; margin-top: 0.3rem; }

  section { padding: 6rem 5vw; position: relative; z-index: 1; }
  .section-label { font-family: 'JetBrains Mono', monospace; font-size: 0.72rem; color: var(--accent); letter-spacing: 0.2em; text-transform: uppercase; margin-bottom: 0.8rem; }
  .section-label::before { content: '// '; }
  h2.section-title { font-family: 'Bebas Neue', sans-serif; font-size: clamp(2.5rem, 6vw, 4.5rem); line-height: 1; color: var(--text); margin-bottom: 3rem; }

  #about { background: var(--bg2); }
  .about-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; max-width: 1100px; margin: 0 auto; }
  .about-text p { font-size: 1.05rem; line-height: 1.8; color: var(--muted); margin-bottom: 1.2rem; }
  .about-text p strong { color: var(--text); }
  .about-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
  .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 4px; padding: 1.5rem; transition: border-color 0.3s, transform 0.3s; }
  .stat-card:hover { border-color: var(--accent); transform: translateY(-4px); }
  .stat-num { font-family: 'Bebas Neue', sans-serif; font-size: 2.8rem; color: var(--accent); line-height: 1; }
  .stat-desc { font-size: 0.8rem; color: var(--muted); margin-top: 0.3rem; }

  .timeline-list { position: relative; padding-left: 2rem; max-width: 800px; margin: 0 auto; }
  .timeline-list::before { content: ''; position: absolute; left: 0; top: 8px; bottom: 8px; width: 1px; background: linear-gradient(to bottom, var(--accent), var(--accent2), transparent); }
  .tl-item { position: relative; padding: 0 0 2.5rem 2.5rem; opacity: 0; transform: translateX(-20px); transition: opacity 0.5s, transform 0.5s; }
  .tl-item.visible { opacity: 1; transform: translateX(0); }
  .tl-dot { position: absolute; left: -6px; top: 4px; width: 13px; height: 13px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 12px var(--glow); }
  .tl-date { font-family: 'JetBrains Mono', monospace; font-size: 0.72rem; color: var(--accent2); letter-spacing: 0.1em; margin-bottom: 0.3rem; }
  .tl-title { font-size: 1.1rem; font-weight: 700; color: var(--text); }
  .tl-desc { font-size: 0.88rem; color: var(--muted); margin-top: 0.3rem; line-height: 1.6; }

  #sponsors { background: var(--bg2); text-align: center; }
  .sponsors-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 1.5rem; max-width: 1000px; margin: 0 auto; }
  .sponsor-card { background: var(--card); border: 1px solid var(--border); border-radius: 4px; padding: 2rem 3rem; display: flex; align-items: center; justify-content: center; min-width: 160px; flex: 1; max-width: 220px; transition: border-color 0.3s, transform 0.3s; cursor: default; }
  .sponsor-card:hover { border-color: var(--accent2); transform: translateY(-4px); }
  .sponsor-logo { font-family: 'Bebas Neue', sans-serif; font-size: 1.5rem; letter-spacing: 0.1em; color: var(--muted); transition: color 0.3s; }
  .sponsor-card:hover .sponsor-logo { color: var(--text); }
  .sponsor-tier { font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; color: var(--accent); letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 2rem; }
  .tier-group { width: 100%; text-align: center; }

  #faq { max-width: 760px; margin: 0 auto; padding-left: 5vw; padding-right: 5vw; }
  .faq-list { display: flex; flex-direction: column; gap: 0.8rem; }
  .faq-item { background: var(--card); border: 1px solid var(--border); border-radius: 4px; overflow: hidden; transition: border-color 0.3s; }
  .faq-item.open { border-color: var(--accent); }
  .faq-q { width: 100%; background: none; border: none; display: flex; align-items: center; justify-content: space-between; padding: 1.2rem 1.5rem; font-family: 'Syne', sans-serif; font-size: 0.95rem; font-weight: 700; color: var(--text); cursor: pointer; text-align: left; gap: 1rem; }
  .faq-icon { width: 22px; height: 22px; border-radius: 50%; border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; font-size: 1rem; color: var(--accent); flex-shrink: 0; transition: transform 0.3s, background 0.3s; }
  .faq-item.open .faq-icon { transform: rotate(45deg); background: var(--accent); color: #000; }
  .faq-a { max-height: 0; overflow: hidden; transition: max-height 0.4s ease; font-size: 0.9rem; color: var(--muted); line-height: 1.7; }
  .faq-a-inner { padding: 0 1.5rem 1.2rem; }
  .faq-item.open .faq-a { max-height: 200px; }

  footer { border-top: 1px solid var(--border); padding: 2.5rem 5vw; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
  .footer-logo { font-family: 'Bebas Neue', sans-serif; font-size: 1.4rem; color: var(--accent); letter-spacing: 0.08em; }
  .footer-copy { font-family: 'JetBrains Mono', monospace; font-size: 0.72rem; color: var(--muted); letter-spacing: 0.06em; }

  @keyframes fadeUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
  .reveal { opacity: 0; transform: translateY(30px); transition: opacity 0.7s ease, transform 0.7s ease; }
  .reveal.visible { opacity: 1; transform: translateY(0); }

  @media (max-width: 768px) {
    .nav-links { display: none; }
    .nav-links.open { display: flex; flex-direction: column; position: fixed; top: 60px; left: 0; right: 0; background: var(--bg); padding: 2rem 5vw; border-bottom: 1px solid var(--border); gap: 1.5rem; }
    .hamburger { display: flex; }
    .about-inner { grid-template-columns: 1fr; gap: 2rem; }
    .about-stats { grid-template-columns: 1fr 1fr; }
    .countdown-wrap { gap: 0.8rem; }
    .cd-block { padding: 0.9rem 1.2rem; min-width: 70px; }
    .cd-num { font-size: 2.2rem; }
    footer { flex-direction: column; text-align: center; }
  }
  @media (max-width: 480px) {
    .about-stats { grid-template-columns: 1fr; }
    .sponsors-grid { flex-direction: column; align-items: center; }
    .sponsor-card { max-width: 100%; width: 100%; }
  }
`;

const timelineItems = [
  { date: "July 20, 2025",  title: "Registrations Open",  desc: "Sign up solo or as a team of up to 4. Fill in your details and pick your problem domain." },
  { date: "August 20, 2025", title: "Idea Submission",      desc: "Submit a 1-page problem statement and proposed solution. Top ideas get early mentor access." },
  { date: "August 26, 2025", title: "Hackathon Begins",     desc: "The clock starts. 48 hours of building, mentorship sessions, workshops, and midnight snacks." },
  { date: "August 28, 2025", title: "Final Presentations",  desc: "Demo your project to a panel of judges from top tech companies and VCs." },
];

const faqItems = [
  { q: "Who can participate?",             a: "Any student currently enrolled in a college or university. We welcome developers, designers, data scientists, and anyone passionate about building." },
  { q: "Is there a registration fee?",     a: "Absolutely not. Deviathon 2.0 is completely free. Food, swag, and workspace are all provided on-site." },
  { q: "Can we form teams?",               a: "Yes! Teams of 2–4 members are encouraged. We also have a team-formation session at the start of the event." },
  { q: "What should I bring?",             a: "Bring your laptop, charger, any hardware you plan to use, and your best ideas. We handle the rest." },
  { q: "What kind of projects can we build?", a: "Anything — web apps, mobile apps, AI/ML, IoT, blockchain. Projects must be built from scratch during the event." },
  { q: "Will there be mentors available?", a: "Yes! 20+ mentors from top companies available throughout the event for 1:1 sessions and workshops." },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const timerRef = useRef(null);

  useEffect(() => {
    // Countdown
    const target = new Date("2026-08-26T08:30:00");
    const pad = (n) => String(Math.floor(n)).padStart(2, "0");
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) return;
      const d = document.getElementById("cd-d");
      const h = document.getElementById("cd-h");
      const m = document.getElementById("cd-m");
      const s = document.getElementById("cd-s");
      if (d) d.textContent = pad(diff / 86400000);
      if (h) h.textContent = pad((diff % 86400000) / 3600000);
      if (m) m.textContent = pad((diff % 3600000) / 60000);
      if (s) s.textContent = pad((diff % 60000) / 1000);
    };
    tick();
    timerRef.current = setInterval(tick, 1000);

    // Theme toggle
    const themeBtn = document.getElementById("themeBtn");
    const handleTheme = () => {
      const isDark = document.documentElement.dataset.theme === "dark";
      document.documentElement.dataset.theme = isDark ? "light" : "dark";
      if (themeBtn) themeBtn.textContent = isDark ? "🌙 Dark" : "☀ Light";
    };
    themeBtn?.addEventListener("click", handleTheme);

    // Hamburger
    const hamburger = document.getElementById("hamburger");
    const navLinks = document.getElementById("navLinks");
    const handleBurger = () => navLinks?.classList.toggle("open");
    hamburger?.addEventListener("click", handleBurger);

    // Scroll reveal
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal, .tl-item").forEach((el) => observer.observe(el));

    // FAQ accordion
    const handleFaq = (e) => {
      const btn = e.target.closest(".faq-q");
      if (!btn) return;
      const item = btn.parentElement;
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((i) => i.classList.remove("open"));
      if (!isOpen) item.classList.add("open");
    };
    document.addEventListener("click", handleFaq);

    return () => {
      clearInterval(timerRef.current);
      themeBtn?.removeEventListener("click", handleTheme);
      hamburger?.removeEventListener("click", handleBurger);
      document.removeEventListener("click", handleFaq);
    };
  }, []);

  return (
    <>
      <style>{styles}</style>

      {/* NAV */}
      <nav>
        <div className="nav-logo">Deviathon</div>
        <ul className="nav-links" id="navLinks">
          <li><a href="#about">About</a></li>
          <li><a href="#timeline">Timeline</a></li>
          <li><a href="#sponsors">Sponsors</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ul>
        <div className="nav-right">
          <button className="theme-btn" id="themeBtn">☀ Light</button>
          <div className="hamburger" id="hamburger">
            <span /><span /><span />
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section id="hero">
        <div className="hero-grid" />
        <div className="hero-glow" />
        <p className="hero-eyebrow">India's boldest student hackathon</p>
        <h1 className="hero-title">Devia<span>thon</span><br />2.0</h1>
        <p className="hero-tagline">Innovate &nbsp;·&nbsp; Build &nbsp;·&nbsp; Disrupt</p>
        <div className="hero-cta">
          <button className="btn-primary" onClick={() => navigate("/register")}>Apply Now</button>
        </div>
        <div className="countdown-wrap">
          <div className="cd-block"><span className="cd-num" id="cd-d">00</span><span className="cd-label">Days</span></div>
          <div className="cd-block"><span className="cd-num" id="cd-h">00</span><span className="cd-label">Hours</span></div>
          <div className="cd-block"><span className="cd-num" id="cd-m">00</span><span className="cd-label">Mins</span></div>
          <div className="cd-block"><span className="cd-num" id="cd-s">00</span><span className="cd-label">Secs</span></div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about">
        <div className="about-inner">
          <div className="about-text reveal">
            <p className="section-label">About the Event</p>
            <h2 className="section-title">What is<br />Deviathon?</h2>
            <p>Deviathon 2.0 is a <strong>48-hour high-intensity hackathon</strong> where student developers, designers, and innovators come together to build solutions that matter.</p>
            <p>From AI and Web3 to sustainability and healthcare — if you can <strong>dream it, you can ship it</strong>. No prior experience needed.</p>
            <p>Join <strong>500+ participants</strong> from across India competing for ₹2,00,000+ in prizes and mentorship from industry leaders.</p>
          </div>
          <div className="about-stats reveal">
            <div className="stat-card"><div className="stat-num">48H</div><div className="stat-desc">Non-stop building</div></div>
            <div className="stat-card"><div className="stat-num">500+</div><div className="stat-desc">Participants expected</div></div>
            <div className="stat-card"><div className="stat-num">₹2L+</div><div className="stat-desc">Prize pool</div></div>
            <div className="stat-card"><div className="stat-num">20+</div><div className="stat-desc">Expert mentors</div></div>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section id="timeline" style={{ maxWidth: "800px", margin: "0 auto", paddingLeft: "5vw", paddingRight: "5vw" }}>
        <div className="reveal">
          <p className="section-label">Schedule</p>
          <h2 className="section-title">Timeline</h2>
        </div>
        <div className="timeline-list">
          {timelineItems.map((item, i) => (
            <div className="tl-item" key={i}>
              <div className="tl-dot" />
              <div className="tl-date">{item.date}</div>
              <div className="tl-title">{item.title}</div>
              <div className="tl-desc">{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SPONSORS */}
      <section id="sponsors">
        <div className="reveal">
          <p className="section-label">Partners</p>
          <h2 className="section-title">Our Sponsors</h2>
        </div>
        <div className="sponsors-grid reveal">
          <div className="tier-group">
            <p className="sponsor-tier">Title Sponsor</p>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div className="sponsor-card" style={{ maxWidth: "280px", borderColor: "rgba(0,245,160,0.3)" }}>
                <div className="sponsor-logo" style={{ fontSize: "2rem", color: "var(--accent)" }}>DEVCRAFT</div>
              </div>
            </div>
          </div>
        </div>
        <div className="sponsors-grid reveal" style={{ marginTop: "2rem" }}>
          <div className="tier-group">
            <p className="sponsor-tier">Gold Sponsors</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", justifyContent: "center" }}>
              <div className="sponsor-card"><div className="sponsor-logo">NEXACLOUD</div></div>
              <div className="sponsor-card"><div className="sponsor-logo">STACKLABS</div></div>
              <div className="sponsor-card"><div className="sponsor-logo">BYTEFORGE</div></div>
            </div>
          </div>
        </div>
        <div className="sponsors-grid reveal" style={{ marginTop: "2rem" }}>
          <div className="tier-group">
            <p className="sponsor-tier">Community Partners</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "center" }}>
              <div className="sponsor-card" style={{ padding: "1.2rem 2rem" }}><div className="sponsor-logo" style={{ fontSize: "1.1rem" }}>GITHUB EDU</div></div>
              <div className="sponsor-card" style={{ padding: "1.2rem 2rem" }}><div className="sponsor-logo" style={{ fontSize: "1.1rem" }}>VERCEL</div></div>
              <div className="sponsor-card" style={{ padding: "1.2rem 2rem" }}><div className="sponsor-logo" style={{ fontSize: "1.1rem" }}>MLSA INDIA</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ maxWidth: "760px", margin: "0 auto", paddingLeft: "5vw", paddingRight: "5vw" }}>
        <div className="reveal">
          <p className="section-label">Got Questions?</p>
          <h2 className="section-title">FAQ</h2>
        </div>
        <div className="faq-list reveal">
          {faqItems.map((item, i) => (
            <div className="faq-item" key={i}>
              <button className="faq-q">{item.q} <span className="faq-icon">+</span></button>
              <div className="faq-a"><div className="faq-a-inner">{item.a}</div></div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-logo">Deviathon 2.0</div>
        <div className="footer-copy">© 2025 Deviathon. Built with ♥ by hackers, for hackers.</div>
      </footer>
    </>
  );
}
