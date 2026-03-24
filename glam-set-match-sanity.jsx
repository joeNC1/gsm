// ============================================================
// GLAM SET & MATCH — WEBSITE (Connected to Sanity CMS)
// File: src/App.jsx  (or pages/index.jsx for Next.js)
// Install: npm install @sanity/client @sanity/image-url
// ============================================================

import { useState, useEffect } from "react";
import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";

// ── SANITY CLIENT SETUP ──────────────────────────────────────
// 👇 Replace these two values with yours from sanity.io/manage
const client = createClient({
  projectId: "YOUR_PROJECT_ID",   // e.g. "abc123de"
  dataset: "production",
  useCdn: true,
  apiVersion: "2024-01-01",
});

const builder = imageUrlBuilder(client);
const urlFor = (source) => source ? builder.image(source).url() : "https://via.placeholder.com/300";

// ── COLORS ───────────────────────────────────────────────────
const C = {
  bg: "#0d2018", bgCard: "#0f2419", greenMid: "#1a4030", green: "#163327",
  accent: "#c8102e", white: "#f5f0e8", cream: "#ede8dc",
  gray: "#8a9e94", grayLight: "#b5c4bc", gold: "#c9a84c",
};

// ── SANITY QUERIES ────────────────────────────────────────────
const QUERIES = {
  heroSlides: `*[_type == "heroSlide" && active == true] | order(order asc) {
    tag, headline, subheadline, backgroundImage
  }`,

  celebrities: `*[_type == "celebrity"] | order(netWorth desc) {
    _id, name, profession, netWorth, country, industry, photo, bio, incomeSources, featured
  }`,

  news: `*[_type == "newsArticle"] | order(publishedAt desc) {
    _id, title, tag, category, coverImage, excerpt, author, publishedAt, featured
  }`,

  charts: `*[_type == "chartEntry"] | order(rank asc) {
    _id, rank, artistName, genre, photo, previousRank, movement
  }`,

  wags: `*[_type == "wag"] {
    _id, name, partner, career, netWorth, photo, bio
  }`,

  awards: `*[_type == "award"] | order(year desc) {
    _id, title, year, winner, winnerPhoto, nominees
  }`,

  interviews: `*[_type == "interview"] | order(publishedAt desc) {
    _id, subject, subtitle, heroImage, pullQuote, publishedAt
  }`,
};

// ── SHARED COMPONENTS ─────────────────────────────────────────
const Grain = () => (
  <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999, opacity: 0.04,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />
);

const Corner = ({ pos = "tr", size = 24 }) => {
  const b = 3;
  const map = {
    tr: { top: 10, right: 10, borderTop: `${b}px solid ${C.accent}`, borderRight: `${b}px solid ${C.accent}` },
    tl: { top: 10, left: 10, borderTop: `${b}px solid ${C.accent}`, borderLeft: `${b}px solid ${C.accent}` },
    br: { bottom: 10, right: 10, borderBottom: `${b}px solid ${C.accent}`, borderRight: `${b}px solid ${C.accent}` },
    bl: { bottom: 10, left: 10, borderBottom: `${b}px solid ${C.accent}`, borderLeft: `${b}px solid ${C.accent}` },
  };
  return <div style={{ position: "absolute", width: size, height: size, ...map[pos] }} />;
};

const Tag = ({ children }) => (
  <span style={{ display: "inline-block", background: C.accent, color: C.white, fontSize: 9,
    letterSpacing: 3, padding: "3px 8px", fontFamily: "sans-serif", fontWeight: 800, textTransform: "uppercase" }}>
    {children}
  </span>
);

const LoadingSpinner = () => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 80 }}>
    <div style={{ width: 40, height: 40, border: `3px solid ${C.greenMid}`, borderTop: `3px solid ${C.accent}`,
      borderRadius: "50%", animation: "spin 1s linear infinite" }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

const SectionHead = ({ label, title }) => (
  <div style={{ padding: "56px 0 40px" }}>
    <div style={{ fontSize: 10, letterSpacing: 4, color: C.accent, textTransform: "uppercase",
      fontFamily: "sans-serif", fontWeight: 700, marginBottom: 10 }}>{label}</div>
    <h1 style={{ fontFamily: "'Georgia', serif", fontSize: 56, fontWeight: 900, color: C.white,
      letterSpacing: -2, lineHeight: 1 }}>{title}</h1>
    <div style={{ width: 48, height: 3, background: C.accent, marginTop: 12 }} />
  </div>
);

// ── MAIN APP ──────────────────────────────────────────────────
export default function GlamSetMatch() {
  const [activeNav, setActiveNav] = useState("Home");
  const [heroIndex, setHeroIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("all");
  const [newsCategory, setNewsCategory] = useState("All");
  const [richTab, setRichTab] = useState("music");
  const [bookmarks, setBookmarks] = useState([]);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // CMS data state
  const [cmsData, setCmsData] = useState({
    heroSlides: [], celebrities: [], news: [],
    charts: [], wags: [], awards: [], interviews: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all data from Sanity
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [heroSlides, celebrities, news, charts, wags, awards, interviews] = await Promise.all([
          client.fetch(QUERIES.heroSlides),
          client.fetch(QUERIES.celebrities),
          client.fetch(QUERIES.news),
          client.fetch(QUERIES.charts),
          client.fetch(QUERIES.wags),
          client.fetch(QUERIES.awards),
          client.fetch(QUERIES.interviews),
        ]);
        setCmsData({ heroSlides, celebrities, news, charts, wags, awards, interviews });
      } catch (err) {
        setError("Could not connect to CMS. Check your Sanity project ID.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Hero auto-slide
  useEffect(() => {
    if (!cmsData.heroSlides.length) return;
    const t = setInterval(() => setHeroIndex(i => (i + 1) % cmsData.heroSlides.length), 5500);
    return () => clearInterval(t);
  }, [cmsData.heroSlides.length]);

  const navItems = ["Home", "Net Worths", "WAGs", "News", "Live Charts", "Interviews", "Rich Lists", "Awards"];

  const s = {
    card: { background: C.bgCard, border: `1px solid ${C.greenMid}`, borderRadius: 2, overflow: "hidden", cursor: "pointer", position: "relative", transition: "border-color 0.2s" },
    inp: { background: C.greenMid, border: `1px solid ${C.green}`, borderRadius: 2, color: C.white, padding: "12px 16px", fontFamily: "sans-serif", fontSize: 14, outline: "none", width: "100%" },
    btn: (outline) => ({ background: outline ? "transparent" : C.accent, color: C.white, border: outline ? `1px solid ${C.accent}` : "none", padding: "12px 28px", cursor: "pointer", fontSize: 11, letterSpacing: 3, textTransform: "uppercase", fontFamily: "sans-serif", fontWeight: 700 }),
    navLink: (active) => ({ padding: "8px 12px", cursor: "pointer", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", fontFamily: "sans-serif", color: active ? C.white : C.gray, borderBottom: active ? `2px solid ${C.accent}` : "2px solid transparent", transition: "all 0.2s", fontWeight: active ? 700 : 400 }),
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
      <div style={{ fontFamily: "'Georgia', serif", fontWeight: 900, fontSize: 24, letterSpacing: 6, color: C.white }}>GLAM SET & MATCH</div>
      <LoadingSpinner />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 32 }}>
      <div style={{ fontFamily: "'Georgia', serif", fontWeight: 900, fontSize: 24, letterSpacing: 6, color: C.white }}>GLAM SET & MATCH</div>
      <div style={{ color: C.accent, fontFamily: "sans-serif", fontSize: 14, textAlign: "center", maxWidth: 400 }}>{error}</div>
      <div style={{ color: C.gray, fontFamily: "sans-serif", fontSize: 12 }}>Make sure you replaced YOUR_PROJECT_ID in the code.</div>
    </div>
  );

  const slide = cmsData.heroSlides[heroIndex] || {};
  const filteredCelebs = cmsData.celebrities.filter(c =>
    (c.name?.toLowerCase().includes(search.toLowerCase()) || c.profession?.toLowerCase().includes(search.toLowerCase())) &&
    (industryFilter === "all" || c.industry === industryFilter)
  );

  // ── HOME PAGE ───────────────────────────────────────────────
  const HomePage = () => (
    <div>
      {/* Hero */}
      <div style={{ position: "relative", height: 560, marginBottom: 64, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${urlFor(slide.backgroundImage)})`, backgroundSize: "cover", backgroundPosition: "center", filter: "brightness(0.3) saturate(0.5)", transition: "all 0.8s" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${C.bg}ee 0%, transparent 60%)` }} />
        <Corner pos="tr" size={40} /><Corner pos="bl" size={40} />
        <div style={{ position: "relative", zIndex: 2, padding: "80px 60px", maxWidth: 800 }}>
          <Tag>{slide.tag || "LATEST"}</Tag>
          <h1 style={{ fontFamily: "'Georgia', serif", fontSize: 50, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2, color: C.white, margin: "20px 0" }}>{slide.headline || "Welcome to Glam Set & Match"}</h1>
          <p style={{ fontFamily: "sans-serif", fontSize: 15, color: C.grayLight, marginBottom: 32, maxWidth: 540 }}>{slide.subheadline}</p>
          <button style={s.btn()}>Read Full Story</button>
        </div>
        {cmsData.heroSlides.length > 1 && (
          <div style={{ position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 8 }}>
            {cmsData.heroSlides.map((_, i) => (
              <div key={i} onClick={() => setHeroIndex(i)} style={{ width: i === heroIndex ? 28 : 8, height: 3, background: i === heroIndex ? C.accent : C.greenMid, cursor: "pointer", transition: "all 0.3s" }} />
            ))}
          </div>
        )}
      </div>

      {/* Trending Net Worths */}
      {cmsData.celebrities.length > 0 && (
        <section style={{ marginBottom: 64 }}>
          <div style={{ fontSize: 10, letterSpacing: 4, color: C.accent, textTransform: "uppercase", fontFamily: "sans-serif", fontWeight: 700, marginBottom: 10 }}>Trending</div>
          <h2 style={{ fontFamily: "'Georgia', serif", fontSize: 38, fontWeight: 900, color: C.white, marginBottom: 8 }}>Net Worth Tracker</h2>
          <div style={{ width: 48, height: 3, background: C.accent, marginBottom: 28 }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {cmsData.celebrities.filter(c => c.featured).slice(0, 4).map(c => (
              <div key={c._id} style={{ ...s.card, display: "flex", alignItems: "center", padding: 18, gap: 14 }}>
                <Corner pos="tr" size={12} />
                <img src={urlFor(c.photo)} alt={c.name} style={{ width: 58, height: 58, borderRadius: "50%", objectFit: "cover", border: `2px solid ${C.accent}` }} />
                <div>
                  <div style={{ fontSize: 10, color: C.accent, letterSpacing: 2, fontFamily: "sans-serif", fontWeight: 700 }}>{(c.profession || "").split(" ")[0].toUpperCase()}</div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{c.name}</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: C.gold, fontFamily: "'Georgia', serif" }}>{c.netWorth}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Latest News */}
      {cmsData.news.length > 0 && (
        <section style={{ marginBottom: 64 }}>
          <div style={{ fontSize: 10, letterSpacing: 4, color: C.accent, textTransform: "uppercase", fontFamily: "sans-serif", fontWeight: 700, marginBottom: 10 }}>Latest</div>
          <h2 style={{ fontFamily: "'Georgia', serif", fontSize: 38, fontWeight: 900, color: C.white, marginBottom: 8 }}>Celebrity News</h2>
          <div style={{ width: 48, height: 3, background: C.accent, marginBottom: 28 }} />
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
            <div style={s.card}>
              <div style={{ position: "relative" }}>
                <img src={urlFor(cmsData.news[0].coverImage)} alt="" style={{ width: "100%", height: 300, objectFit: "cover", filter: "brightness(0.65)", display: "block" }} />
                <div style={{ position: "absolute", top: 16, left: 16 }}><Tag>{cmsData.news[0].tag}</Tag></div>
              </div>
              <div style={{ padding: 24 }}>
                <div style={{ fontSize: 11, color: C.gray, fontFamily: "sans-serif", marginBottom: 8 }}>{cmsData.news[0].category} · {new Date(cmsData.news[0].publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
                <h3 style={{ fontFamily: "'Georgia', serif", fontSize: 22, fontWeight: 900, lineHeight: 1.2, marginBottom: 10 }}>{cmsData.news[0].title}</h3>
                <p style={{ fontFamily: "sans-serif", fontSize: 13, color: C.grayLight, lineHeight: 1.6 }}>{cmsData.news[0].excerpt}</p>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {cmsData.news.slice(1, 4).map(a => (
                <div key={a._id} style={{ ...s.card, display: "flex", height: 100, overflow: "hidden" }}>
                  <img src={urlFor(a.coverImage)} alt="" style={{ width: 110, objectFit: "cover", flexShrink: 0, filter: "brightness(0.7)" }} />
                  <div style={{ padding: "10px 14px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <div style={{ marginBottom: 5 }}><Tag>{a.tag}</Tag></div>
                    <div style={{ fontFamily: "'Georgia', serif", fontSize: 13, fontWeight: 700, lineHeight: 1.3 }}>{(a.title || "").substring(0, 65)}...</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Live Charts Preview */}
      {cmsData.charts.length > 0 && (
        <section style={{ marginBottom: 64 }}>
          <div style={{ fontSize: 10, letterSpacing: 4, color: C.accent, textTransform: "uppercase", fontFamily: "sans-serif", fontWeight: 700, marginBottom: 10 }}>This Week</div>
          <h2 style={{ fontFamily: "'Georgia', serif", fontSize: 38, fontWeight: 900, color: C.white, marginBottom: 8 }}>Live Charts</h2>
          <div style={{ width: 48, height: 3, background: C.accent, marginBottom: 28 }} />
          <div style={{ background: C.bgCard, border: `1px solid ${C.greenMid}`, padding: 28, position: "relative" }}>
            <Corner pos="tr" size={22} /><Corner pos="bl" size={22} />
            {cmsData.charts.slice(0, 5).map((c, i) => (
              <div key={c._id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 0", borderBottom: i < 4 ? `1px solid ${C.greenMid}` : "none" }}>
                <div style={{ width: 32, textAlign: "center", fontFamily: "'Georgia', serif", fontSize: 26, fontWeight: 900, color: i === 0 ? C.accent : C.gray }}>{c.rank}</div>
                <div style={{ fontSize: 13, color: c.movement === "up" ? "#4caf50" : c.movement === "down" ? C.accent : C.gray, fontWeight: 700 }}>{c.movement === "up" ? "▲" : c.movement === "down" ? "▼" : "—"}</div>
                <img src={urlFor(c.photo)} alt="" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: `2px solid ${C.greenMid}` }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{c.artistName}</div>
                  <div style={{ fontSize: 11, color: C.gray, fontFamily: "sans-serif" }}>{c.genre}</div>
                </div>
              </div>
            ))}
            <button onClick={() => setActiveNav("Live Charts")} style={{ ...s.btn(true), marginTop: 20, display: "block" }}>View Full Chart →</button>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section style={{ textAlign: "center", padding: "56px 32px", background: `linear-gradient(135deg, ${C.greenMid}, ${C.bg})`, border: `1px solid ${C.greenMid}`, position: "relative" }}>
        <Corner pos="tr" size={24} /><Corner pos="tl" size={24} /><Corner pos="br" size={24} /><Corner pos="bl" size={24} />
        <div style={{ fontSize: 10, letterSpacing: 4, color: C.accent, textTransform: "uppercase", fontFamily: "sans-serif", fontWeight: 700, marginBottom: 10 }}>Join the Inner Circle</div>
        <h2 style={{ fontFamily: "'Georgia', serif", fontSize: 36, fontWeight: 900, color: C.white, marginBottom: 12 }}>Get Exclusive Access</h2>
        <p style={{ fontFamily: "sans-serif", fontSize: 14, color: C.grayLight, margin: "0 auto 28px", maxWidth: 440 }}>Rich lists, net worth reveals & breaking celebrity news — weekly.</p>
        {subscribed ? (
          <div style={{ fontFamily: "sans-serif", fontSize: 15, color: "#4caf50", fontWeight: 700 }}>✓ You're on the list. Welcome to the inner circle.</div>
        ) : (
          <div style={{ display: "flex", maxWidth: 400, margin: "0 auto" }}>
            <input value={email} onChange={e => setEmail(e.target.value)} style={{ ...s.inp, borderRadius: "2px 0 0 2px", borderRight: "none" }} placeholder="your@email.com" />
            <button onClick={() => { if (email) setSubscribed(true); }} style={{ ...s.btn(), borderRadius: "0 2px 2px 0", whiteSpace: "nowrap" }}>Subscribe</button>
          </div>
        )}
      </section>
    </div>
  );

  // ── NET WORTHS PAGE ──────────────────────────────────────────
  const NetWorthsPage = () => (
    <div>
      <SectionHead label="Financial Profiles" title="Celebrity Net Worths" />
      <div style={{ display: "flex", gap: 12, marginBottom: 32, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...s.inp, maxWidth: 280 }} placeholder="Search celebrity..." />
        <select value={industryFilter} onChange={e => setIndustryFilter(e.target.value)} style={{ background: C.greenMid, border: `1px solid ${C.green}`, color: C.white, padding: "12px 16px", fontFamily: "sans-serif", fontSize: 14, outline: "none", cursor: "pointer" }}>
          {["all", "music", "sports", "film", "business"].map(v => <option key={v} value={v}>{v === "all" ? "All Industries" : v.charAt(0).toUpperCase() + v.slice(1)}</option>)}
        </select>
      </div>
      {filteredCelebs.length === 0 && <div style={{ color: C.gray, fontFamily: "sans-serif", padding: 40, textAlign: "center" }}>No celebrities found. Add some in your Sanity dashboard!</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
        {filteredCelebs.map(c => (
          <div key={c._id} style={s.card}>
            <div style={{ height: 6, background: `linear-gradient(to right, ${C.accent}, ${C.gold})` }} />
            <div style={{ padding: 24, position: "relative" }}>
              <Corner pos="tr" size={14} />
              <div style={{ display: "flex", gap: 14, marginBottom: 16 }}>
                <img src={urlFor(c.photo)} alt={c.name} style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", border: `3px solid ${C.accent}`, flexShrink: 0 }} />
                <div>
                  <h3 style={{ fontFamily: "'Georgia', serif", fontSize: 18, fontWeight: 900, marginBottom: 3 }}>{c.name}</h3>
                  <div style={{ fontSize: 11, color: C.gray, fontFamily: "sans-serif", marginBottom: 6 }}>{c.profession}</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: C.gold, fontFamily: "'Georgia', serif" }}>{c.netWorth}</div>
                </div>
              </div>
              <p style={{ fontSize: 11, color: C.grayLight, fontFamily: "sans-serif", lineHeight: 1.6, marginBottom: 14 }}>{c.bio}</p>
              {c.incomeSources?.length > 0 && (
                <>
                  <div style={{ fontSize: 10, letterSpacing: 2, color: C.accent, fontFamily: "sans-serif", fontWeight: 700, marginBottom: 8 }}>INCOME SOURCES</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {c.incomeSources.map((inc, i) => (
                      <span key={i} style={{ fontSize: 10, padding: "2px 7px", border: `1px solid ${C.greenMid}`, color: C.grayLight, fontFamily: "sans-serif" }}>{inc}</span>
                    ))}
                  </div>
                </>
              )}
              <div style={{ marginTop: 12, fontSize: 11, color: C.gray, fontFamily: "sans-serif" }}>🌍 {c.country}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ── NEWS PAGE ────────────────────────────────────────────────
  const NewsPage = () => {
    const cats = ["All", "Music", "Sports", "Film", "Business", "Lifestyle"];
    const filtered = newsCategory === "All" ? cmsData.news : cmsData.news.filter(a => a.category === newsCategory);
    return (
      <div>
        <SectionHead label="Editorial" title="Celebrity News" />
        <div style={{ display: "flex", gap: 6, marginBottom: 32, flexWrap: "wrap" }}>
          {cats.map(c => (
            <button key={c} onClick={() => setNewsCategory(c)} style={{ background: newsCategory === c ? C.accent : "transparent", color: newsCategory === c ? C.white : C.gray, border: `1px solid ${newsCategory === c ? C.accent : C.greenMid}`, padding: "8px 18px", cursor: "pointer", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", fontFamily: "sans-serif", fontWeight: 700 }}>
              {c}
            </button>
          ))}
        </div>
        {filtered.length === 0 && <div style={{ color: C.gray, fontFamily: "sans-serif", padding: 40, textAlign: "center" }}>No articles yet. Publish some in your Sanity dashboard!</div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 24 }}>
          {filtered.map(a => (
            <div key={a._id} style={s.card}>
              <div style={{ position: "relative" }}>
                <img src={urlFor(a.coverImage)} alt="" style={{ width: "100%", height: 200, objectFit: "cover", display: "block", filter: "brightness(0.8)" }} />
                <div style={{ position: "absolute", top: 14, left: 14 }}><Tag>{a.tag}</Tag></div>
                <button onClick={() => setBookmarks(b => b.includes(a._id) ? b.filter(x => x !== a._id) : [...b, a._id])} style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.6)", border: "none", color: bookmarks.includes(a._id) ? C.gold : C.white, fontSize: 16, cursor: "pointer", padding: 5 }}>
                  {bookmarks.includes(a._id) ? "★" : "☆"}
                </button>
              </div>
              <div style={{ padding: 20 }}>
                <div style={{ fontSize: 10, color: C.gray, fontFamily: "sans-serif", marginBottom: 8, letterSpacing: 1 }}>{a.category?.toUpperCase()} · {a.publishedAt ? new Date(a.publishedAt).toLocaleDateString() : ""}</div>
                <h3 style={{ fontFamily: "'Georgia', serif", fontSize: 17, fontWeight: 900, lineHeight: 1.25, marginBottom: 8 }}>{a.title}</h3>
                <p style={{ fontFamily: "sans-serif", fontSize: 12, color: C.grayLight, lineHeight: 1.6, marginBottom: 14 }}>{a.excerpt}</p>
                <div style={{ fontSize: 11, color: C.gray, fontFamily: "sans-serif" }}>By {a.author}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── LIVE CHARTS PAGE ─────────────────────────────────────────
  const LiveChartsPage = () => (
    <div>
      <SectionHead label="Real-Time" title="Live Charts" />
      {cmsData.charts.length === 0 && <div style={{ color: C.gray, fontFamily: "sans-serif", padding: 40, textAlign: "center" }}>No chart entries yet. Add them in your Sanity dashboard!</div>}
      <div style={{ background: C.bgCard, border: `1px solid ${C.greenMid}`, position: "relative" }}>
        <Corner pos="tr" size={22} />
        <div style={{ padding: "20px 28px 18px", borderBottom: `1px solid ${C.greenMid}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontFamily: "'Georgia', serif", fontSize: 26, fontWeight: 900 }}>Top Artists</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#4caf50", boxShadow: "0 0 8px #4caf50", animation: "pulse 1.5s infinite" }} />
            <span style={{ fontSize: 10, color: "#4caf50", fontFamily: "sans-serif", letterSpacing: 2 }}>LIVE</span>
          </div>
        </div>
        {cmsData.charts.map((c, i) => (
          <div key={c._id} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 28px", borderBottom: i < cmsData.charts.length - 1 ? `1px solid rgba(26,64,48,0.5)` : "none" }}>
            <div style={{ width: 44, fontFamily: "'Georgia', serif", fontSize: 32, fontWeight: 900, textAlign: "center", color: i === 0 ? C.gold : C.gray }}>{c.rank}</div>
            <div style={{ width: 22, textAlign: "center", fontSize: 15, fontWeight: 900, color: c.movement === "up" ? "#4caf50" : c.movement === "down" ? C.accent : C.gray }}>
              {c.movement === "up" ? "↑" : c.movement === "down" ? "↓" : c.movement === "new" ? "★" : "·"}
            </div>
            <img src={urlFor(c.photo)} alt="" style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover", border: `2px solid ${i < 3 ? C.accent : C.greenMid}` }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Georgia', serif", fontSize: 18, fontWeight: 900 }}>{c.artistName}</div>
              <div style={{ fontSize: 11, color: C.gray, fontFamily: "sans-serif" }}>{c.genre}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 9, color: C.gray, fontFamily: "sans-serif", letterSpacing: 1 }}>PREV</div>
              <div style={{ fontFamily: "'Georgia', serif", fontSize: 18, color: C.grayLight }}>#{c.previousRank}</div>
            </div>
          </div>
        ))}
      </div>
      <style>{`@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }`}</style>
    </div>
  );

  // ── RICH LISTS PAGE ──────────────────────────────────────────
  const RichListsPage = () => {
    const list = cmsData.celebrities
      .filter(c => c.industry === richTab)
      .sort((a, b) => parseFloat(b.netWorth?.replace(/[^0-9.]/g, "") || 0) - parseFloat(a.netWorth?.replace(/[^0-9.]/g, "") || 0));
    return (
      <div>
        <SectionHead label="Rankings" title="Rich Lists 2026" />
        <div style={{ display: "flex", gap: 4, marginBottom: 32, borderBottom: `1px solid ${C.greenMid}` }}>
          {[["music", "Musicians"], ["sports", "Athletes"], ["film", "Actors"], ["business", "Entrepreneurs"]].map(([val, label]) => (
            <button key={val} onClick={() => setRichTab(val)} style={{ background: richTab === val ? C.accent : "transparent", color: richTab === val ? C.white : C.gray, border: "none", padding: "12px 20px", cursor: "pointer", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", fontFamily: "sans-serif", fontWeight: 700 }}>
              {label}
            </button>
          ))}
        </div>
        {list.length === 0 && <div style={{ color: C.gray, fontFamily: "sans-serif", padding: 40, textAlign: "center" }}>No entries for this category. Add celebrities in your Sanity dashboard and set their industry.</div>}
        <div style={{ background: C.bgCard, border: `1px solid ${C.greenMid}`, position: "relative" }}>
          <Corner pos="tr" size={22} />
          {list.map((c, i) => (
            <div key={c._id} style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 28px", borderBottom: i < list.length - 1 ? `1px solid ${C.greenMid}` : "none" }}>
              <div style={{ width: 52, fontFamily: "'Georgia', serif", fontSize: 38, fontWeight: 900, textAlign: "center", color: i === 0 ? C.gold : i < 3 ? C.accent : C.greenMid }}>{i + 1}</div>
              <div style={{ width: 3, height: 52, background: i === 0 ? C.gold : i < 3 ? C.accent : C.greenMid, flexShrink: 0 }} />
              <img src={urlFor(c.photo)} alt={c.name} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: `2px solid ${i === 0 ? C.gold : C.greenMid}` }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Georgia', serif", fontSize: 20, fontWeight: 900 }}>{c.name}</div>
                <div style={{ fontSize: 11, color: C.gray, fontFamily: "sans-serif" }}>{c.country} · {c.profession}</div>
              </div>
              <div style={{ fontFamily: "'Georgia', serif", fontSize: 28, fontWeight: 900, color: C.gold }}>{c.netWorth}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── WAGs PAGE ────────────────────────────────────────────────
  const WAGsPage = () => (
    <div>
      <SectionHead label="Relationships & Profiles" title="WAGs" />
      {cmsData.wags.length === 0 && <div style={{ color: C.gray, fontFamily: "sans-serif", padding: 40, textAlign: "center" }}>No WAG profiles yet. Add them in your Sanity dashboard!</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
        {cmsData.wags.map(w => (
          <div key={w._id} style={s.card}>
            <div style={{ position: "relative" }}>
              <img src={urlFor(w.photo)} alt={w.name} style={{ width: "100%", height: 280, objectFit: "cover", display: "block", filter: "brightness(0.75)" }} />
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "40px 20px 20px", background: `linear-gradient(transparent, rgba(13,32,24,0.98))` }}>
                <h3 style={{ fontFamily: "'Georgia', serif", fontSize: 22, fontWeight: 900, marginBottom: 4 }}>{w.name}</h3>
                <div style={{ fontSize: 12, color: C.accent, fontFamily: "sans-serif", fontWeight: 700 }}>{w.partner}</div>
              </div>
              <Corner pos="tr" size={14} />
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 10, color: C.gray, fontFamily: "sans-serif", letterSpacing: 1 }}>CAREER</div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{w.career}</div>
                </div>
                {w.netWorth && (
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 10, color: C.gray, fontFamily: "sans-serif", letterSpacing: 1 }}>NET WORTH</div>
                    <div style={{ fontFamily: "'Georgia', serif", fontSize: 18, fontWeight: 900, color: C.gold }}>{w.netWorth}</div>
                  </div>
                )}
              </div>
              {w.bio && <p style={{ fontSize: 12, color: C.grayLight, fontFamily: "sans-serif", lineHeight: 1.6 }}>{w.bio}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ── INTERVIEWS PAGE ──────────────────────────────────────────
  const InterviewsPage = () => (
    <div>
      <SectionHead label="Long-Form" title="Interviews" />
      {cmsData.interviews.length === 0 && <div style={{ color: C.gray, fontFamily: "sans-serif", padding: 40, textAlign: "center" }}>No interviews yet. Add them in your Sanity dashboard!</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 28 }}>
        {cmsData.interviews.map(int => (
          <div key={int._id} style={s.card}>
            <div style={{ position: "relative" }}>
              <img src={urlFor(int.heroImage)} alt="" style={{ width: "100%", height: 300, objectFit: "cover", filter: "brightness(0.5)", display: "block" }} />
              <Corner pos="tr" size={20} /><Corner pos="bl" size={20} />
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 28 }}>
                <Tag>EXCLUSIVE INTERVIEW</Tag>
                <h2 style={{ fontFamily: "'Georgia', serif", fontSize: 26, fontWeight: 900, marginTop: 10, marginBottom: 6 }}>{int.subject}</h2>
                <p style={{ fontFamily: "sans-serif", fontSize: 14, color: C.grayLight }}>{int.subtitle}</p>
              </div>
            </div>
            {int.pullQuote && (
              <div style={{ padding: 24 }}>
                <blockquote style={{ borderLeft: `4px solid ${C.accent}`, paddingLeft: 18, fontFamily: "'Georgia', serif", fontSize: 16, fontStyle: "italic", color: C.cream, lineHeight: 1.5, margin: 0 }}>
                  "{int.pullQuote}"
                </blockquote>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // ── AWARDS PAGE ──────────────────────────────────────────────
  const AwardsPage = () => (
    <div>
      <SectionHead label="Annual Ceremony" title="GSM Awards 2026" />
      {cmsData.awards.length === 0 && <div style={{ color: C.gray, fontFamily: "sans-serif", padding: 40, textAlign: "center" }}>No awards yet. Add them in your Sanity dashboard!</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 28 }}>
        {cmsData.awards.map(a => (
          <div key={a._id} style={{ ...s.card, padding: 0 }}>
            <div style={{ height: 6, background: `linear-gradient(to right, ${C.accent}, ${C.gold})` }} />
            <div style={{ padding: 28, position: "relative" }}>
              <Corner pos="tr" size={18} />
              <div style={{ fontSize: 10, letterSpacing: 3, color: C.gold, fontFamily: "sans-serif", fontWeight: 700, marginBottom: 10 }}>🏆 {a.year} AWARD</div>
              <h3 style={{ fontFamily: "'Georgia', serif", fontSize: 18, fontWeight: 900, lineHeight: 1.2, marginBottom: 20 }}>{a.title}</h3>
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, background: C.greenMid, marginBottom: 16 }}>
                <img src={urlFor(a.winnerPhoto)} alt="" style={{ width: 52, height: 52, borderRadius: "50%", border: `3px solid ${C.gold}`, objectFit: "cover" }} />
                <div>
                  <div style={{ fontSize: 10, color: C.gold, fontFamily: "sans-serif", letterSpacing: 2, fontWeight: 700 }}>WINNER</div>
                  <div style={{ fontFamily: "'Georgia', serif", fontSize: 18, fontWeight: 900 }}>{a.winner}</div>
                </div>
              </div>
              <div style={{ fontSize: 10, color: C.gray, fontFamily: "sans-serif", letterSpacing: 2, marginBottom: 8, fontWeight: 700 }}>NOMINEES</div>
              {a.nominees?.map((n, j) => (
                <div key={j} style={{ padding: "7px 0", borderBottom: j < a.nominees.length - 1 ? `1px solid ${C.greenMid}` : "none", fontSize: 13, color: C.grayLight, fontFamily: "sans-serif" }}>{n}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const pages = {
    Home: <HomePage />,
    "Net Worths": <NetWorthsPage />,
    WAGs: <WAGsPage />,
    News: <NewsPage />,
    "Live Charts": <LiveChartsPage />,
    Interviews: <InterviewsPage />,
    "Rich Lists": <RichListsPage />,
    Awards: <AwardsPage />,
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.white, fontFamily: "'Georgia', serif", overflowX: "hidden" }}>
      <Grain />
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: ${C.accent}; }
        @keyframes ticker { from { transform: translateX(100vw); } to { transform: translateX(-200%); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Nav */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(13,32,24,0.97)", borderBottom: `1px solid ${C.greenMid}`, backdropFilter: "blur(10px)" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 62 }}>
          <div onClick={() => setActiveNav("Home")} style={{ cursor: "pointer", lineHeight: 1 }}>
            <div style={{ fontFamily: "'Georgia', serif", fontWeight: 900, fontSize: 18, letterSpacing: 4, textTransform: "uppercase", color: C.white }}>GLAM SET & MATCH</div>
            <div style={{ fontSize: 8, letterSpacing: 5, color: C.accent, textTransform: "uppercase", fontFamily: "sans-serif" }}>Entertainment Intelligence</div>
          </div>
          <ul style={{ display: "flex", listStyle: "none", margin: 0, padding: 0 }}>
            {navItems.map(item => (
              <li key={item} style={s.navLink(activeNav === item)} onClick={() => { setActiveNav(item); setMenuOpen(false); }}>{item}</li>
            ))}
          </ul>
          {bookmarks.length > 0 && <div style={{ fontSize: 11, color: C.gold, fontFamily: "sans-serif" }}>★ {bookmarks.length}</div>}
        </div>
      </nav>

      {/* Ticker */}
      <div style={{ background: C.accent, overflow: "hidden", whiteSpace: "nowrap", padding: "5px 0" }}>
        <div style={{ display: "inline-block", animation: "ticker 35s linear infinite", fontFamily: "sans-serif", fontSize: 10, letterSpacing: 2, color: C.white, fontWeight: 700 }}>
          🔴 LIVE: All content managed via Sanity CMS &nbsp;·&nbsp; Update net worths, news & charts from your dashboard &nbsp;·&nbsp; Publish articles in seconds &nbsp;·&nbsp; GSM Rich List 2026 now live &nbsp;·&nbsp;
        </div>
      </div>

      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px 80px" }}>
        {pages[activeNav] || <HomePage />}
      </main>

      <footer style={{ background: C.bgCard, borderTop: `1px solid ${C.greenMid}`, padding: "36px 24px 20px", textAlign: "center" }}>
        <div style={{ fontFamily: "'Georgia', serif", fontWeight: 900, fontSize: 18, letterSpacing: 4, marginBottom: 4 }}>GLAM SET & MATCH</div>
        <div style={{ fontSize: 8, letterSpacing: 5, color: C.accent, fontFamily: "sans-serif", marginBottom: 16 }}>ENTERTAINMENT INTELLIGENCE</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 20, flexWrap: "wrap", marginBottom: 16 }}>
          {navItems.map(n => <span key={n} onClick={() => setActiveNav(n)} style={{ fontSize: 9, letterSpacing: 2, color: C.gray, cursor: "pointer", fontFamily: "sans-serif" }}>{n.toUpperCase()}</span>)}
        </div>
        <div style={{ fontSize: 10, color: C.greenMid, fontFamily: "sans-serif" }}>© 2026 Glam Set & Match. All rights reserved.</div>
      </footer>
    </div>
  );
}
