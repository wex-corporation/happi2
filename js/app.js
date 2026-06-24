/* ============================================================
   RIPVAULT prototype — interactions & motion
   ============================================================ */
(function () {
  "use strict";

  /* ---------- card archetypes ---------- */
  /* Real TCG card art (Pokémon via pokemontcg.io, Yu-Gi-Oh! via YGOPRODeck replica
     scans) stored locally in assets/cards/. Reference imagery for concept evaluation
     only — not licensed for production/redistribution; a real build would use actual
     vaulted-inventory photos. Rarity always derives from a card's tier so the image
     and the rarity chip can never disagree. To add cards: drop a file in assets/cards/
     and append a row here. */
  const CARDS = [
    { file: "pk-charizard.png",      game: "pokemon", tier: "mythic",    n: "Charizard",               set: "Pokémon · Base Set",  g: "🔥", c: ["#ff7a2e", "#5a1f0f"] },
    { file: "yg-blue-eyes.jpg",      game: "yugioh",  tier: "mythic",    n: "Blue-Eyes White Dragon",  set: "Yu-Gi-Oh! · LOB",     g: "🐉", c: ["#7fb4ff", "#16335a"] },
    { file: "yg-slifer.jpg",         game: "yugioh",  tier: "mythic",    n: "Slifer the Sky Dragon",   set: "Yu-Gi-Oh! · God Card", g: "🐍", c: ["#ff3d3d", "#5a0f0f"] },
    { file: "pk-blastoise.png",      game: "pokemon", tier: "legendary", n: "Blastoise",               set: "Pokémon · Base Set",  g: "💧", c: ["#3da0ff", "#10335a"] },
    { file: "pk-venusaur.png",       game: "pokemon", tier: "legendary", n: "Venusaur",                set: "Pokémon · Base Set",  g: "🌿", c: ["#4ade80", "#10401f"] },
    { file: "yg-dark-magician.jpg",  game: "yugioh",  tier: "legendary", n: "Dark Magician",           set: "Yu-Gi-Oh! · LOB",     g: "🪄", c: ["#b06bff", "#2d1a5a"] },
    { file: "yg-red-eyes.jpg",       game: "yugioh",  tier: "legendary", n: "Red-Eyes B. Dragon",      set: "Yu-Gi-Oh!",           g: "🐲", c: ["#ff2e2e", "#3a0f0f"] },
    { file: "pk-mewtwo.png",         game: "pokemon", tier: "epic",      n: "Mewtwo",                  set: "Pokémon · Base Set",  g: "🧬", c: ["#c89bff", "#2d1a5a"] },
    { file: "pk-alakazam.png",       game: "pokemon", tier: "epic",      n: "Alakazam",                set: "Pokémon · Base Set",  g: "🥄", c: ["#ffb02e", "#5a3a0f"] },
    { file: "yg-dm-girl.jpg",        game: "yugioh",  tier: "epic",      n: "Dark Magician Girl",      set: "Yu-Gi-Oh!",           g: "✨", c: ["#ff8fd0", "#5a1f3d"] },
    { file: "yg-summoned-skull.jpg", game: "yugioh",  tier: "epic",      n: "Summoned Skull",          set: "Yu-Gi-Oh! · MRD",     g: "💀", c: ["#b9a36b", "#2a2410"] },
    { file: "pk-zapdos.png",         game: "pokemon", tier: "rare",      n: "Zapdos",                  set: "Pokémon · Base Set",  g: "⚡", c: ["#ffd23d", "#5a4310"] },
    { file: "pk-gyarados.png",       game: "pokemon", tier: "rare",      n: "Gyarados",                set: "Pokémon · Base Set",  g: "🌊", c: ["#3d9bff", "#10335a"] },
    { file: "pk-machamp.png",        game: "pokemon", tier: "rare",      n: "Machamp",                 set: "Pokémon · Base Set",  g: "💪", c: ["#9aa0b0", "#2a2e3a"] },
    { file: "yg-stardust.jpg",       game: "yugioh",  tier: "rare",      n: "Stardust Dragon",         set: "Yu-Gi-Oh! · Synchro", g: "⭐", c: ["#8fd0ff", "#16335a"] },
    { file: "yg-exodia.jpg",         game: "yugioh",  tier: "rare",      n: "Exodia",                  set: "Yu-Gi-Oh! · LOB",     g: "🔱", c: ["#ffc24a", "#5a3a0f"] },
  ];
  const CARDPATH = "assets/cards/";
  const byTier = {};
  CARDS.forEach((c) => { (byTier[c.tier] = byTier[c.tier] || []).push(c); });
  const RARITY = ["rare", "epic", "legendary", "mythic"];
  const RLABEL = { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legend", mythic: "✦ Mythic" };

  const rint = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[rint(0, arr.length - 1)];
  const pickByTier = (t) => { const p = byTier[t] || CARDS; return p[rint(0, p.length - 1)]; };
  const cardByFile = (f) => CARDS.find((c) => c.file === f) || CARDS[0];

  function priceFor(r) {
    return ({ common: rint(8, 60), rare: rint(60, 280), epic: rint(280, 800),
      legendary: rint(800, 2400), mythic: rint(2400, 9000) })[r];
  }
  function fmt(n) { return n.toLocaleString("en-US"); }

  function cardHTML(opt) {
    opt = opt || {};
    const card = opt.card || (opt.file ? cardByFile(opt.file) : (opt.rarity ? pickByTier(opt.rarity) : pick(CARDS)));
    const r = card.tier;
    const price = opt.price != null ? opt.price : priceFor(r);
    const num = opt.num || rint(1, 999);
    const total = opt.total || pick([100, 250, 500, 1000]);
    return `<a class="tcard tcard--${r}" data-tilt data-go="card">
      <div class="tcard__art" style="background:linear-gradient(160deg, ${card.c[0]}40, ${card.c[1]})">
        <img src="${CARDPATH}${card.file}" alt="${card.n}" loading="lazy" onerror="this.remove()">
      </div>
      <div class="tcard__foil"></div>
      <div class="tcard__top">
        <span class="tcard__num">#${String(num).padStart(4, "0")}/${total}</span>
        <span class="chip chip--${r}">${RLABEL[r]}</span>
      </div>
      <div class="tcard__bot">
        <div class="tcard__name">${card.n}</div>
        <div class="tcard__meta">${card.set}</div>
        <div class="tcard__price">₮ ${fmt(price)}</div>
      </div>
    </a>`;
  }

  /* ---------- fill card grids ---------- */
  function fillGrids() {
    document.querySelectorAll("[data-cards]").forEach((el) => {
      if (el.dataset.filled) return;
      const key = el.dataset.cards;
      const n = parseInt(el.dataset.n || "5", 10);
      let html = "";
      if (key === "trending" || key === "market" || key === "collection" || key === "profile") {
        const forceMythic = key === "profile";
        for (let i = 0; i < n; i++) {
          html += cardHTML(forceMythic && i < 2 ? { rarity: "mythic" } : {});
        }
      } else if (key === "post1") {
        html = cardHTML({ file: "pk-charizard.png" }) + cardHTML({ rarity: "legendary" }) + cardHTML({ rarity: "epic" });
      } else if (key === "post2") {
        for (let i = 0; i < n; i++) html += cardHTML({ rarity: pick(["rare", "epic"]) });
      } else if (key === "betme") {
        html = cardHTML({ file: "pk-venusaur.png" }) + cardHTML({ file: "pk-alakazam.png" });
      } else if (key === "betthem") {
        html = cardHTML({ file: "yg-blue-eyes.jpg" }) + cardHTML({ file: "pk-gyarados.png" });
      } else {
        for (let i = 0; i < n; i++) html += cardHTML();
      }
      el.innerHTML = html;
      el.dataset.filled = "1";
    });
  }

  /* ---------- hero cards (big) ---------- */
  function fillHero() {
    const el = document.getElementById("heroCards");
    if (!el) return;
    el.innerHTML =
      cardHTML({ file: "pk-blastoise.png" }) +
      cardHTML({ file: "pk-charizard.png" }) +
      cardHTML({ file: "yg-dark-magician.jpg" }) +
      cardHTML({ file: "pk-zapdos.png" });
  }

  /* ---------- product detail big card ---------- */
  function fillPD() {
    const el = document.getElementById("pdCard");
    if (el) el.innerHTML = cardHTML({ file: "pk-charizard.png", num: 4, total: 102, price: 1240 });
  }

  /* ---------- appbar + tabbar injection ---------- */
  const APPNAV = [
    ["home", "Discover"], ["market", "Market"], ["boxes", "Boxes"],
    ["community", "Community"], ["leaders", "Ranks"],
  ];
  const TABS = [
    ["home", "◎", "Home"], ["market", "▦", "Market"], ["boxes", "🎁", "Boxes"],
    ["community", "✺", "Social"], ["wallet", "◈", "Wallet"],
  ];
  function buildChrome() {
    document.querySelectorAll("[data-appbar]").forEach((el) => {
      const active = el.dataset.appbar;
      el.outerHTML = `<div class="appbar">
        <div class="logo"><span class="mark"></span> RIP<b>VAULT</b></div>
        <nav>${APPNAV.map(([k, l]) => `<a data-screen="${k}" class="${k === active ? "on" : ""}">${l}</a>`).join("")}</nav>
        <div class="searchbox">🔍 <input placeholder="Search cards, sets, collectors…"></div>
        <div class="bal-pill"><span class="usdt">₮</span> 2,310</div>
        <div class="avatar" data-go="profile"></div>
      </div>`;
    });
    document.querySelectorAll("[data-tabbar]").forEach((el) => {
      const active = el.dataset.tabbar;
      el.outerHTML = `<div class="tabbar">${TABS.map(([k, i, l]) =>
        `<a data-screen="${k}" class="${k === active ? "on" : ""}"><span class="ti">${i}</span>${l}</a>`).join("")}</div>`;
    });
  }

  /* ---------- ticker / live feed ---------- */
  function fillTicker() {
    const el = document.getElementById("ticker");
    if (!el) return;
    const items = [];
    for (let i = 0; i < 10; i++) {
      const c = pick(CARDS), p = priceFor(c.tier);
      const up = Math.random() > 0.4;
      items.push(`<span class="ti">${c.g} <b>${c.n}</b> ₮${fmt(p)} <span class="${up ? "pos" : "neg"}">${up ? "▲" : "▼"}${rint(1, 24)}%</span></span>`);
    }
    el.innerHTML = items.join("") + items.join(""); // duplicate for seamless loop
  }
  function fillLiveFeed() {
    const el = document.getElementById("liveFeed");
    if (!el) return;
    const users = ["@neo_kai", "@slabqueen", "@RyuMaster", "@cardwitch", "@drako", "@mintlord"];
    let html = "";
    for (let i = 0; i < 6; i++) {
      const c = pick(CARDS), r = c.tier;
      html += `<div class="feed-item">
        <div class="mini" style="background:#160f28 url('${CARDPATH}${c.file}') center 22%/cover"></div>
        <div class="ft"><div class="a"><b>${pick(users)}</b> pulled <span class="chip chip--${r}" style="font-size:9px;padding:1px 6px">${RLABEL[r]}</span></div>
        <div class="t">${c.n} · ${rint(1, 59)}s ago</div></div>
        <div class="val pos">₮${fmt(priceFor(r))}</div></div>`;
    }
    el.innerHTML = html;
  }

  /* ---------- leaderboard list ---------- */
  function fillLB() {
    const el = document.getElementById("lbList");
    if (!el) return;
    const users = ["mintlord", "drako", "ghostroll", "pikathief", "voidcaller", "slab_god", "kanto_kid", "holohunter"];
    let html = "";
    for (let i = 0; i < 8; i++) {
      const c = pick(CARDS), v = rint(20, 190);
      html += `<div class="lb-row">
        <span class="rank">${i + 4}</span>
        <div class="who"><div class="av"></div><div><b>@${users[i]}</b><div class="xs muted">${rint(120, 900)} cards</div></div></div>
        <span class="badge"><span class="chip chip--${c.tier}" style="font-size:9px">${c.n}</span></span>
        <span class="metric pos">$${v}k</span></div>`;
    }
    el.innerHTML = html;
  }

  /* ---------- box store ---------- */
  function fillBoxes() {
    const el = document.getElementById("boxGrid");
    if (!el) return;
    const boxes = [
      { n: "Crimson Dragon · Genesis", g: "🐉", price: 120, left: 312, odds: [["Mythic", 0.8, "var(--r-mythic)"], ["Legend", 4, "var(--r-legendary)"], ["Epic", 15, "var(--r-epic)"], ["Rare+", 80, "var(--r-rare)"]] },
      { n: "Neo Genesis · Standard", g: "⚡", price: 60, left: 1840, odds: [["Mythic", 0.3, "var(--r-mythic)"], ["Legend", 2, "var(--r-legendary)"], ["Epic", 10, "var(--r-epic)"], ["Rare+", 88, "var(--r-rare)"]] },
      { n: "Stardust · Whale", g: "✨", price: 250, left: 88, odds: [["Mythic", 2.5, "var(--r-mythic)"], ["Legend", 9, "var(--r-legendary)"], ["Epic", 24, "var(--r-epic)"], ["Rare+", 64, "var(--r-rare)"]] },
      { n: "Rookie Starter", g: "🃏", price: 25, left: 5200, odds: [["Mythic", 0.1, "var(--r-mythic)"], ["Legend", 1, "var(--r-legendary)"], ["Epic", 6, "var(--r-epic)"], ["Rare+", 93, "var(--r-rare)"]] },
      { n: "Sports Vault · NBA", g: "🏀", price: 80, left: 640, odds: [["Mythic", 1, "var(--r-mythic)"], ["Legend", 5, "var(--r-legendary)"], ["Epic", 18, "var(--r-epic)"], ["Rare+", 76, "var(--r-rare)"]] },
      { n: "Grand Line · One Piece", g: "🏴‍☠️", price: 50, left: 2100, odds: [["Mythic", 0.4, "var(--r-mythic)"], ["Legend", 3, "var(--r-legendary)"], ["Epic", 12, "var(--r-epic)"], ["Rare+", 85, "var(--r-rare)"]] },
    ];
    el.innerHTML = boxes.map((b) => `<div class="box-card">
      <div class="top"><div class="box-obj"><div class="face"><span class="em">${b.g}</span></div></div></div>
      <div class="body">
        <h3>${b.n}</h3>
        <div class="odds">${b.odds.map((o) => `<div class="odd"><span class="label" style="color:${o[2]}">${o[0]}</span>
          <span class="track"><span class="fill" style="width:${Math.min(100, o[1] * (o[0] === "Rare+" ? 1 : 6) + 6)}%;background:${o[2]}"></span></span>
          <span class="pct">${o[1]}%</span></div>`).join("")}</div>
        <div class="between"><span class="mono" style="font-weight:700;font-size:17px">${b.price} ₮</span><span class="chip chip--ghost">${fmt(b.left)} left</span></div>
        <button class="btn btn--hot btn--block" style="margin-top:12px" data-go="open">💥 Open · ${b.price} ₮</button>
      </div></div>`).join("");
  }

  /* ---------- sparkline chart ---------- */
  function drawChart() {
    const svg = document.getElementById("pdChart");
    if (!svg || svg.dataset.drawn) return;
    const W = 600, H = 150, pts = 40;
    let y = 70, d = [];
    for (let i = 0; i < pts; i++) {
      y += (Math.random() - 0.42) * 14;
      y = Math.max(20, Math.min(120, y));
      d.push([(i / (pts - 1)) * W, H - y]);
    }
    const line = d.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = line + ` L${W} ${H} L0 ${H} Z`;
    svg.innerHTML = `
      <defs>
        <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(196,255,61,.35)"/>
          <stop offset="100%" stop-color="rgba(196,255,61,0)"/>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#cg)"/>
      <path d="${line}" fill="none" stroke="var(--lime)" stroke-width="2.5" stroke-linejoin="round"/>`;
    svg.dataset.drawn = "1";
  }

  /* ---------- navigation ---------- */
  const CRUMB = {
    landing: "Landing", onboard: "Onboarding", home: "Home / Discover", market: "Marketplace",
    card: "Card Detail", trade: "Buy / Sell", boxes: "Random Boxes", open: "Pack Opening",
    collection: "My Collection", vault: "Vault & Auth", community: "Community", bet: "Card Wager",
    leaders: "Leaderboards", profile: "Profile", wallet: "Wallet", admin: "Admin · Box Builder",
  };
  function showScreen(key) {
    const target = document.getElementById("s-" + key);
    if (!target) return;
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("on"));
    target.classList.add("on");
    document.querySelectorAll(".shell__nav .nav-item").forEach((n) =>
      n.classList.toggle("on", n.dataset.screen === key));
    const cb = document.getElementById("crumb");
    if (cb) cb.textContent = CRUMB[key] || key;
    // sync appbar + tab active states
    document.querySelectorAll(".appbar nav a, .tabbar a").forEach((a) =>
      a.classList.toggle("on", a.dataset.screen === key));
    document.getElementById("stage").scrollTop = 0;
    if (key === "card") drawChart();
    if (key === "open") resetOpener();
  }

  /* ---------- pack opening ---------- */
  function spawnConfetti() {
    const c = document.getElementById("confetti");
    if (!c) return;
    c.innerHTML = "";
    const cols = ["#ff2e88", "#25e7ff", "#c4ff3d", "#ffc24a", "#b06bff", "#ffffff"];
    for (let i = 0; i < 70; i++) {
      const s = document.createElement("i");
      s.style.left = Math.random() * 100 + "%";
      s.style.background = cols[i % cols.length];
      s.style.animation = `confettiFall ${1 + Math.random() * 1.4}s ${Math.random() * 0.5}s var(--ease) forwards`;
      s.style.opacity = "1";
      c.appendChild(s);
    }
  }
  function resetOpener() {
    const pre = document.getElementById("preReveal"), rev = document.getElementById("revealStage"),
      pack = document.getElementById("pack3d"), opener = document.getElementById("opener");
    if (!pre) return;
    pre.style.display = "flex";
    rev.classList.remove("on");
    opener.classList.remove("revealing");
    pack.classList.remove("shake", "burst");
    const cf = document.getElementById("confetti"); if (cf) cf.innerHTML = "";
  }
  function ripPack() {
    const pre = document.getElementById("preReveal"), rev = document.getElementById("revealStage"),
      pack = document.getElementById("pack3d"), flash = document.getElementById("flash"),
      opener = document.getElementById("opener"), banner = document.getElementById("rarityBanner"),
      card = document.getElementById("revealCard");
    pack.classList.add("shake");
    opener.classList.add("revealing");
    setTimeout(() => {
      pack.classList.add("burst");
      flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
    }, 1500);
    setTimeout(() => {
      pre.style.display = "none";
      // weighted: mostly show a big hit for delight
      const r = Math.random() < 0.6 ? "mythic" : pick(["legendary", "epic"]);
      banner.textContent = (r === "mythic" ? "MYTHIC PULL!" : r === "legendary" ? "LEGENDARY!" : "EPIC PULL!");
      card.innerHTML = cardHTML({ rarity: r });
      rev.classList.add("on");
      spawnConfetti();
    }, 2100);
  }

  /* ---------- 3D tilt ---------- */
  function bindTilt() {
    const stage = document.getElementById("stage");
    stage.addEventListener("mousemove", (e) => {
      const card = e.target.closest("[data-tilt]");
      if (!card) return;
      const rc = card.getBoundingClientRect();
      const px = (e.clientX - rc.left) / rc.width, py = (e.clientY - rc.top) / rc.height;
      card.style.transform = `perspective(700px) rotateY(${(px - 0.5) * 18}deg) rotateX(${(0.5 - py) * 18}deg) translateY(-6px) scale(1.04)`;
      const foil = card.querySelector(".tcard__foil");
      if (foil) foil.style.backgroundPosition = `${px * 100}% ${py * 100}%`;
    });
    stage.addEventListener("mouseout", (e) => {
      const card = e.target.closest("[data-tilt]");
      if (card) card.style.transform = "";
    });
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------- global click delegation ---------- */
  function bindEvents() {
    document.addEventListener("click", (e) => {
      const nav = e.target.closest("[data-screen]");
      if (nav) { e.preventDefault(); showScreen(nav.dataset.screen); return; }
      const go = e.target.closest("[data-go]");
      if (go) { e.preventDefault(); showScreen(go.dataset.go); return; }
      const tt = e.target.closest("[data-toast]");
      if (tt) { e.preventDefault(); toast(tt.dataset.toast); return; }
      if (e.target.closest("#ripBtn")) { ripPack(); return; }
      if (e.target.closest("#ripAgain")) { resetOpener(); return; }
      if (e.target.closest("#pack3d")) { ripPack(); return; }
    });
    // device toggle
    document.getElementById("deviceToggle").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll("#deviceToggle button").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      document.getElementById("stage").dataset.device = b.dataset.dev;
    });
  }

  /* ---------- init ---------- */
  fillHero();
  fillGrids();
  fillPD();
  buildChrome();
  fillTicker();
  fillLiveFeed();
  fillLB();
  fillBoxes();
  bindTilt();
  bindEvents();

  // deep-link a screen via ?s=key  (for preview/screenshots)
  const qs = new URLSearchParams(location.search).get("s");
  if (qs) showScreen(qs);
  if (location.search.indexOf("dev=mobile") > -1) {
    document.querySelectorAll("#deviceToggle button").forEach((x) => x.classList.remove("on"));
    const mb = document.querySelector('#deviceToggle [data-dev="mobile"]');
    if (mb) mb.classList.add("on");
    document.getElementById("stage").dataset.device = "mobile";
  }
})();
