(function () {
  "use strict";

  const DATA = window.GUIDE_DATA;
  const STORAGE_KEY = "sanctuary-guide-v1";

  const ICONS = {
    crusader: '<path d="M12 2.8l7 2.9v5.9c0 4.6-2.8 7.8-7 9.5-4.2-1.7-7-4.9-7-9.5V5.7l7-2.9z"/><path d="M12 6.8v8.4M8.2 10.6h7.6"/>',
    barbarian: '<path d="M5.5 19.5c0-7 2.8-12 6.5-12s6.5 5 6.5 12"/><path d="M4.2 9.3C2.8 8.2 2 6.5 2.5 4.5c2 .1 3.8 1.1 5 2.8M19.8 9.3c1.4-1.1 2.2-2.8 1.7-4.8-2 .1-3.8 1.1-5 2.8"/><path d="M8.2 19.5c.9-2 2.1-3 3.8-3s2.9 1 3.8 3"/><path d="M9.2 13.3h.01M14.8 13.3h.01"/>',
    "demon-hunter": '<path d="M5 3.5c6.1 2.1 9.4 6.2 10.5 12.4"/><path d="M5 3.5c3.2 6.1 6.5 9.4 12.6 10.5"/><path d="M3.5 3.5l17 17"/><path d="M15.2 15.2l-4.2.9M15.2 15.2l.9-4.2"/>',
    monk: '<path d="M12 2.8c1.9 2.8 2.8 5 2.8 6.9 2-.9 3.7-2.1 4.8-3.8 1.9 4 .8 8.7-2.2 11.6-1.9 1.7-4 2.5-5.4 2.5s-3.5-.8-5.4-2.5C3.6 14.6 2.5 9.9 4.4 5.9c1.1 1.7 2.8 2.9 4.8 3.8 0-1.9.9-4.1 2.8-6.9z"/><path d="M12 11c1 1.9 1.1 3.8.2 5.8-.9-2-.8-3.9-.2-5.8z"/>',
    necromancer: '<path d="M12 2.9c4.8 0 7.8 3.3 7.8 7.6 0 2.4-.9 3.8-2.4 5v2.4c0 1.4-1 2.4-2.4 2.4H9c-1.4 0-2.4-1-2.4-2.4v-2.4c-1.5-1.2-2.4-2.6-2.4-5 0-4.3 3-7.6 7.8-7.6z"/><circle cx="9" cy="11" r="1.25"/><circle cx="15" cy="11" r="1.25"/><path d="M10 19.8V22M14 19.8V22"/>',
    "witch-doctor": '<path d="M5 7.2C5 4.3 8 3 12 3s7 1.3 7 4.2v4.6c0 4-3 7.8-7 9.1-4-1.3-7-5.1-7-9.1V7.2z"/><path d="M8 9.2h2.1M13.9 9.2H16"/><path d="M9 15.2c1 .9 2 1.3 3 1.3s2-.4 3-1.3"/><path d="M12 3.2V1.6M4.4 10.2L2.6 11M19.6 10.2l1.8.8"/>',
    wizard: '<path d="M12 2.2l2.1 6.4 6.7 1.4-5.3 3.2 1.4 6.8L12 16.2 7.1 20l1.4-6.8-5.3-3.2 6.7-1.4L12 2.2z"/><circle cx="12" cy="11.3" r="1.4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    follower: '<path d="M5 13c0-4.4 3.1-8 7-8s7 3.6 7 8v3a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-3z"/><path d="M8 13h8M12 5V3"/>',
    sparkle: '<path d="M12 2.5l1.8 5.7 5.7 1.8-5.7 1.8L12 17.5l-1.8-5.7L4.5 10l5.7-1.8L12 2.5z"/><path d="M19 16l.6 1.9 1.9.6-1.9.6L19 21l-.6-1.9-1.9-.6 1.9-.6L19 16z"/>'
  };

  function icon(name, size) {
    const s = size || 18;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function plural(n, forms) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  function makeDefaultState() {
    const heroes = {};
    DATA.characters.forEach(function (c) {
      heroes[c.id] = { level: c.level, act: c.act, notes: "" };
    });
    return { version: 21, activeId: "aruna", heroes: heroes };
  }

  function loadState() {
    const out = makeDefaultState();
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch (e) {
      raw = null;
    }
    if (!raw || typeof raw !== "object") return out;
    if (raw.heroes && typeof raw.heroes === "object") {
      DATA.characters.forEach(function (c) {
        const h = raw.heroes[c.id];
        if (!h || typeof h !== "object") return;
        out.heroes[c.id].level = clamp(Math.round(Number(h.level) || c.level), 1, 70);
        out.heroes[c.id].act = clamp(Math.round(Number(h.act) || c.act), 1, 5);
        out.heroes[c.id].notes = typeof h.notes === "string" ? h.notes.slice(0, 8000) : "";
      });
    }
    if (typeof raw.activeId === "string" && out.heroes[raw.activeId]) out.activeId = raw.activeId;
    const rawVersion = Number(raw.version) || 1;
    if (rawVersion < 3) {
      if (rawVersion < 2 && Number(raw.heroes && raw.heroes.satander && raw.heroes.satander.level) === 35) {
        out.heroes.satander.level = 38;
      }
      if (out.heroes.satander.level === 38) out.heroes.satander.level = 43;
      out.version = 3;
    }
    if (rawVersion < 4) {
      if (out.heroes.satander.level < 52) out.heroes.satander.level = 52;
      if (out.heroes.satander.act < 3) out.heroes.satander.act = 3;
      out.version = 4;
    }
    if (rawVersion < 5) {
      if (out.heroes.satan.level < 35) out.heroes.satan.level = 35;
      out.version = 5;
    }
    if (rawVersion < 6) {
      if (out.heroes.satan.level < 38) out.heroes.satan.level = 38;
      out.version = 6;
    }
    if (rawVersion < 7) {
      if (out.heroes.satan.level < 39) out.heroes.satan.level = 39;
      out.version = 7;
    }
    if (rawVersion < 8) {
      if (out.heroes.satan.level < 41) out.heroes.satan.level = 41;
      out.version = 8;
    }
    if (rawVersion < 9) {
      if (out.heroes.satan.level < 42) out.heroes.satan.level = 42;
      out.version = 9;
    }
    if (rawVersion < 10) {
      if (out.heroes.satan.level < 44) out.heroes.satan.level = 44;
      out.version = 10;
    }
    if (rawVersion < 11) {
      if (out.heroes.satan.level < 45) out.heroes.satan.level = 45;
      out.version = 11;
    }
    if (rawVersion < 12) {
      if (out.heroes.satan.level < 46) out.heroes.satan.level = 46;
      out.version = 12;
    }
    if (rawVersion < 13) {
      if (out.heroes.satan.level < 46) out.heroes.satan.level = 46;
      if (out.heroes.satan.act < 3) out.heroes.satan.act = 3;
      out.version = 13;
    }
    if (rawVersion < 14) {
      if (out.heroes.satan.level < 48) out.heroes.satan.level = 48;
      out.version = 14;
    }
    if (rawVersion < 15) {
      if (out.heroes.satan.level < 49) out.heroes.satan.level = 49;
      out.version = 15;
    }
    if (rawVersion < 16) {
      if (out.heroes.satan.level < 49) out.heroes.satan.level = 49;
      if (out.heroes.satan.act < 4) out.heroes.satan.act = 4;
      out.activeId = "aruna";
      out.version = 16;
    }
    if (rawVersion < 17) {
      if (out.heroes.aruna.level < 33) out.heroes.aruna.level = 33;
      out.activeId = "aruna";
      out.version = 17;
    }
    if (rawVersion < 18) {
      if (out.heroes.aruna.level < 34) out.heroes.aruna.level = 34;
      out.activeId = "aruna";
      out.version = 18;
    }
    if (rawVersion < 19) {
      if (out.heroes.aruna.level < 36) out.heroes.aruna.level = 36;
      out.activeId = "aruna";
      out.version = 19;
    }
    if (rawVersion < 20) {
      if (out.heroes.aruna.level < 37) out.heroes.aruna.level = 37;
      out.activeId = "aruna";
      out.version = 20;
    }
    if (rawVersion < 21) {
      out.heroes.satan.act = 3;
      out.version = 21;
    }
    if (rawVersion < 21) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(out));
      } catch (e) {
        /* сохранение недоступно — работаем дальше в памяти */
      }
    }
    return out;
  }

  let state = loadState();
  const ui = { showAllMilestones: false, toastTimer: null, noteTimer: null };

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* localStorage может быть недоступен — просто продолжаем без сохранения */
    }
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function getHero() {
    return DATA.characters.find(function (c) { return c.id === state.activeId; }) || DATA.characters[0];
  }

  function getClass(hero) {
    return DATA.classes[hero.classId];
  }

  function getHeroState(id) {
    return state.heroes[id];
  }

  function currentEntry(chain, level) {
    let cur = null;
    chain.forEach(function (e) { if (e.min <= level) cur = e; });
    return cur;
  }

  function nextEntry(chain, level) {
    return chain.find(function (e) { return e.min > level; }) || null;
  }

  function stepName(entry, current) {
    if (!entry) return "";
    if (current && entry.skill && current.skill === entry.skill) return entry.rune || entry.skill;
    if (entry.rune) return entry.skill + " — " + entry.rune;
    return entry.skill;
  }

  function currentPassive(passive, level) {
    if (level < passive.unlock) return null;
    let cur = null;
    passive.chain.forEach(function (e) {
      const at = Math.max(passive.unlock, e.min);
      if (at <= level) cur = e;
    });
    return cur;
  }

  function nextPassive(passive, level) {
    for (let i = 0; i < passive.chain.length; i++) {
      const e = passive.chain[i];
      const at = Math.max(passive.unlock, e.min);
      if (at > level) return { at: at, name: e.name, note: e.note };
    }
    return null;
  }

  function collectMilestones(cls, level) {
    const map = new Map();
    function add(lvl, item) {
      if (lvl <= level || lvl > 70) return;
      if (!map.has(lvl)) map.set(lvl, []);
      const arr = map.get(lvl);
      if (!arr.some(function (x) { return x.slot === item.slot && x.text === item.text; })) arr.push(item);
    }
    cls.slots.forEach(function (slot) {
      const cur = currentEntry(slot.chain, level);
      slot.chain.forEach(function (e) {
        if (e.min > level) add(e.min, { slot: slot.label, text: stepName(e, cur), hint: slot.hint });
      });
    });
    cls.passives.forEach(function (p, i) {
      p.chain.forEach(function (e) {
        const at = Math.max(p.unlock, e.min);
        if (at > level) add(at, { slot: "Пассивка " + (i + 1), text: e.name, hint: e.note });
      });
    });
    return Array.from(map.entries())
      .sort(function (a, b) { return a[0] - b[0]; })
      .map(function (pair) { return { level: pair[0], items: pair[1] }; });
  }

  function collectUnlocksAt(cls, level) {
    const out = [];
    cls.slots.forEach(function (slot) {
      const before = currentEntry(slot.chain, level - 1);
      slot.chain.forEach(function (e) {
        if (e.min === level) out.push({ slot: slot.label, text: stepName(e, before) });
      });
    });
    cls.passives.forEach(function (p, i) {
      p.chain.forEach(function (e) {
        const at = Math.max(p.unlock, e.min);
        if (at === level) out.push({ slot: "Пассивка " + (i + 1), text: e.name });
      });
    });
    return out;
  }

  function applyAccent() {
    const cls = getClass(getHero());
    document.documentElement.style.setProperty("--accent", cls.color);
    document.documentElement.style.setProperty("--accent-soft", cls.soft);
  }

  function renderSidebar() {
    const groups = new Map();
    let sum = 0;
    let maxLevel = 0;
    let nearest = DATA.characters[0];
    DATA.characters.forEach(function (c) {
      const hs = state.heroes[c.id];
      const act = clamp(hs.act, 1, 5);
      if (!groups.has(act)) groups.set(act, []);
      groups.get(act).push({ c: c, hs: hs });
      sum += hs.level;
      if (hs.level > maxLevel) { maxLevel = hs.level; nearest = c; }
    });
    const total = DATA.characters.length;
    const avg = Math.round(sum / total);
    const actsSorted = Array.from(groups.keys()).sort(function (a, b) { return b - a; });

    let html = '<div class="brand">' +
      '<div class="brand-mark">' + icon("wizard", 28) + "</div>" +
      '<div><div class="brand-title">Путь Нефалима</div>' +
      '<div class="brand-sub">дневник прокачки · Diablo III</div></div>' +
      "</div>" +
      '<div class="side-summary">' +
      '<div class="summary-item"><span class="summary-num">' + total + '</span><span class="summary-label">' + plural(total, ["герой", "героя", "героев"]) + "</span></div>" +
      '<div class="summary-sep"></div>' +
      '<div class="summary-item"><span class="summary-num">' + avg + '</span><span class="summary-label">средний ур.</span></div>' +
      '<div class="summary-sep"></div>' +
      '<div class="summary-item"><span class="summary-num">' + (70 - maxLevel) + '</span><span class="summary-label">до 70 у ' + esc(nearest.name) + "</span></div>" +
      "</div>" +
      '<div class="side-heading"><span>Герои</span><span>' + total + "</span></div>";

    actsSorted.forEach(function (act) {
      const list = groups.get(act).sort(function (a, b) {
        return b.hs.level - a.hs.level || a.c.name.localeCompare(b.c.name, "ru");
      });
      const actData = DATA.acts[act];
      html += '<div class="side-group">' +
        '<div class="side-group-title"><span>' + esc(actData.title) + '</span><span>' + list.length + "</span></div>" +
        '<div class="hero-list">';
      list.forEach(function (item) {
        const c = item.c;
        const hs = item.hs;
        const cls = DATA.classes[c.classId];
        const active = state.activeId === c.id;
        html += '<button type="button" class="hero-item' + (active ? " active" : "") + '" data-hero="' + c.id + '" aria-pressed="' + active + '" style="--hero-color:' + cls.color + ";--hero-soft:" + cls.soft + '">' +
          '<span class="hero-crest">' + icon(cls.icon, 22) + "</span>" +
          '<span class="hero-item-text"><span class="hero-item-name">' + esc(c.name) + '</span>' +
          '<span class="hero-item-meta">' + esc(c.classLabel) + " · " + esc(hs.level) + " ур.</span></span>" +
          '<span class="hero-item-level">' + esc(hs.level) + "</span>" +
          "</button>";
      });
      html += "</div></div>";
    });

    html += '<div class="side-foot">Уровень и акт меняются на панели героя. Сверху — акты, внутри акта — по уровню.</div>';
    $("#sidebar").innerHTML = html;
  }

  function renderCampaign() {
    const byAct = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    DATA.characters.forEach(function (c) {
      const hs = state.heroes[c.id];
      byAct[clamp(hs.act, 1, 5)].push({ c: c, hs: hs });
    });
    const nonEmpty = [1, 2, 3, 4, 5].filter(function (a) { return byAct[a].length > 0; });
    const frontier = nonEmpty.length ? Math.min.apply(null, nonEmpty) : 1;
    const frontierCount = byAct[frontier].length;
    const nextAct = frontier < 5 ? frontier + 1 : null;
    const nextPart = nextAct && byAct[nextAct].length
      ? " · впереди " + DATA.acts[nextAct].title + " (" + byAct[nextAct].length + ")"
      : "";

    let html = '<div class="card-head campaign-head">' +
      '<div><div class="eyebrow">кампания</div><h2>Поход по актам</h2></div>' +
      '<div class="campaign-status"><span class="status-dot"></span> Волна: ' + esc(DATA.acts[frontier].title) +
      " · осталось " + frontierCount + " " + plural(frontierCount, ["герой", "героя", "героев"]) + esc(nextPart) + "</div>" +
      '</div><div class="act-track">';

    for (let a = 1; a <= 5; a++) {
      const list = byAct[a].sort(function (x, y) {
        return y.hs.level - x.hs.level || x.c.name.localeCompare(y.c.name, "ru");
      });
      html += '<div class="act-col' + (a === frontier ? " frontier" : "") + (list.length === 0 ? " empty" : "") + '" title="' + esc(DATA.acts[a].note) + '">' +
        '<div class="act-head"><span class="act-num">' + DATA.acts[a].numeral + '</span><span class="act-title">' + esc(DATA.acts[a].title) + "</span></div>" +
        '<div class="act-sub">' + esc(DATA.acts[a].subtitle) + '</div><div class="act-chips">';
      if (!list.length) {
        html += '<span class="act-none">пока пусто</span>';
      } else {
        list.forEach(function (item) {
          const c = item.c;
          const cls = DATA.classes[c.classId];
          const active = state.activeId === c.id;
          html += '<button type="button" class="act-chip' + (active ? " active" : "") + '" data-hero="' + c.id + '" style="--hero-color:' + cls.color + '" title="' + esc(c.name + " · " + c.classLabel + " · " + item.hs.level + " ур.") + '">' +
            '<span class="chip-dot">' + icon(cls.icon, 12) + '</span><span>' + esc(c.name) + "</span></button>";
        });
      }
      html += "</div></div>";
    }
    html += "</div>";
    $("#campaignCard").innerHTML = html;
  }

  function renderHeroHeader() {
    const hero = getHero();
    const cls = getClass(hero);
    const hs = getHeroState(hero.id);
    const pct = (hs.level / 70) * 100;
    $("#heroCard").innerHTML =
      '<div class="hero-top">' +
      '<div class="hero-crest big">' + icon(cls.icon, 38) + "</div>" +
      '<div class="hero-identity">' +
      '<div class="eyebrow">' + esc(cls.name) + " · " + esc(cls.stat) + " · " + esc(cls.resource) + "</div>" +
      "<h1>" + esc(hero.name) + "</h1>" +
      '<div class="hero-meta"><span>' + esc(hero.classLabel) + '</span><span class="dot">·</span><span>Акт ' + DATA.acts[hs.act].numeral + '</span><span class="dot">·</span><span>' + esc(DATA.acts[hs.act].subtitle) + "</span></div>" +
      "</div>" +
      '<div class="act-switch" role="group" aria-label="Текущий акт героя">' +
      [1, 2, 3, 4, 5].map(function (a) {
        const active = a === hs.act;
        return '<button type="button" class="act-btn' + (active ? " active" : "") + '" data-act="' + a + '" aria-pressed="' + active + '" title="' + esc(DATA.acts[a].title + " · " + DATA.acts[a].subtitle) + '">' + DATA.acts[a].numeral + "</button>";
      }).join("") +
      "</div></div>" +
      '<div class="level-row">' +
      '<div class="level-orb" data-level-orb style="--p:' + pct.toFixed(2) + '">' +
      '<div class="level-orb-inner"><span class="level-num" data-level-big>' + hs.level + '</span><span class="level-of">из 70</span></div></div>' +
      '<div class="level-controls">' +
      '<div class="level-head"><span class="level-label">Уровень героя</span><span class="level-remaining" data-level-remaining></span></div>' +
      '<input type="range" class="level-range" min="1" max="70" step="1" value="' + hs.level + '" data-level-range aria-label="Уровень героя">' +
      '<div class="level-ticks" aria-hidden="true"><span>1</span><span>30</span><span>50</span><span>70</span></div>' +
      "</div>" +
      '<div class="level-buttons">' +
      '<button type="button" class="step-btn" data-level-step="-1" aria-label="Уровень ниже">−</button>' +
      '<input type="number" class="level-input" min="1" max="70" step="1" value="' + hs.level + '" data-level-input aria-label="Уровень числом">' +
      '<button type="button" class="step-btn" data-level-step="1" aria-label="Уровень выше">+</button>' +
      "</div></div>";
    updateLevelUI();
  }

  function updateLevelUI() {
    const hero = getHero();
    const hs = getHeroState(hero.id);
    const big = $("[data-level-big]");
    if (!big) return;
    big.textContent = hs.level;
    const rem = $("[data-level-remaining]");
    if (rem) {
      rem.textContent = hs.level >= 70
        ? "максимум · 70"
        : "до 70 — " + (70 - hs.level) + " " + plural(70 - hs.level, ["уровень", "уровня", "уровней"]);
    }
    const orb = $("[data-level-orb]");
    if (orb) orb.style.setProperty("--p", ((hs.level / 70) * 100).toFixed(2));
    const range = $("[data-level-range]");
    if (range) range.value = hs.level;
    const input = $("[data-level-input]");
    if (input && Number(input.value) !== hs.level) input.value = hs.level;
  }

  function renderBuild() {
    const hero = getHero();
    const cls = getClass(hero);
    const lvl = getHeroState(hero.id).level;
    const cards = cls.slots.map(function (slot) {
      const cur = currentEntry(slot.chain, lvl);
      const next = nextEntry(slot.chain, lvl);
      let content;
      if (!cur) {
        const first = slot.chain[0];
        content = '<div class="skill locked">Откроется на ' + first.min + ' ур.</div><div class="rune muted">' + (first.rune ? esc(first.rune) : "—") + "</div>";
      } else {
        const nextText = next ? stepName(next, cur) : "";
        content = '<div class="skill">' + esc(cur.skill) + "</div>" +
          '<div class="rune">' + (cur.rune ? '<span class="rune-mark" aria-hidden="true">✦</span>' + esc(cur.rune) : '<span class="muted">без руны</span>') + "</div>" +
          (next ? '<div class="next-up"><span class="arrow">→</span> на ' + next.min + ": " + esc(nextText) + "</div>" : "") +
          '<p class="slot-hint">' + esc(slot.hint) + "</p>";
      }
      return '<article class="slot-card"><div class="slot-label">' + esc(slot.label) + "</div>" + content + "</article>";
    }).join("");
    $("#buildCard").innerHTML = '<div class="card-head">' +
      '<div><div class="eyebrow">активный билд</div><h2>Билд на ' + lvl + " уровень</h2></div>" +
      '<div class="head-note">6 слотов · руны подставляются по уровню</div></div>' +
      '<div class="slots-grid">' + cards + "</div>";
  }

  function renderPassives() {
    const hero = getHero();
    const cls = getClass(hero);
    const lvl = getHeroState(hero.id).level;
    const items = cls.passives.map(function (p, i) {
      const cur = currentPassive(p, lvl);
      if (!cur) {
        const first = p.chain[0];
        return '<div class="passive locked"><div class="passive-slot">' + (i + 1) + '</div>' +
          '<div class="passive-body"><div class="passive-name">' + esc(first ? first.name : "—") + "</div>" +
          '<div class="passive-note">Откроется на ' + p.unlock + " уровне" + (first ? " · " + esc(first.note) : "") + "</div></div>" +
          '<span class="lock">' + icon("lock", 16) + "</span></div>";
      }
      const next = nextPassive(p, lvl);
      return '<div class="passive"><div class="passive-slot">' + (i + 1) + '</div>' +
        '<div class="passive-body"><div class="passive-name">' + esc(cur.name) + "</div>" +
        '<div class="passive-note">' + esc(cur.note) + "</div>" +
        (next ? '<div class="next-up">→ на ' + next.at + ": " + esc(next.name) + "</div>" : "") +
        "</div></div>";
    }).join("");
    $("#passivesCard").innerHTML = '<div class="card-head"><div><div class="eyebrow">три слота до 70</div><h2>Пассивки</h2></div>' +
      '<div class="head-note">слоты открываются на 10, 20, 30 и 70</div></div>' +
      '<div class="passives-grid">' + items + "</div>";
  }

  function renderMilestones() {
    const hero = getHero();
    const cls = getClass(hero);
    const lvl = getHeroState(hero.id).level;
    const groups = collectMilestones(cls, lvl);
    if (!groups.length) {
      $("#milestonesCard").innerHTML = '<div class="card-head"><div><div class="eyebrow">маршрут</div><h2>Следующие вехи</h2></div></div>' +
        '<div class="complete-box"><div class="complete-icon">' + icon("sparkle", 26) + "</div><div>" +
        "<strong>70-й уровень — прокачка пройдена.</strong><p>Четвёртый слот пассивок открыт. Дальше — классовый сет, Куб Канаи, легендарные самоцветы и Заклинательница на большинство билдов.</p></div></div>";
      return;
    }
    const visible = ui.showAllMilestones ? groups : groups.slice(0, 5);
    const cards = visible.map(function (g) {
      return '<div class="ms-row' + (g.level === lvl + 1 ? " next" : "") + '">' +
        '<div class="ms-badge"><span class="ms-level">' + g.level + '</span><span class="ms-word">ур.</span></div>' +
        '<div class="ms-items">' + g.items.map(function (it) {
          return '<div class="ms-item" title="' + esc(it.hint || "") + '"><span class="ms-slot">' + esc(it.slot) + '</span><span class="ms-text">' + esc(it.text) + "</span></div>";
        }).join("") + "</div></div>";
    }).join("");
    const more = groups.length > 5
      ? '<button type="button" class="btn ghost small" data-action="toggle-milestones">' + (ui.showAllMilestones ? "Свернуть" : "Показать все (" + groups.length + ")") + "</button>"
      : "";
    $("#milestonesCard").innerHTML = '<div class="card-head"><div><div class="eyebrow">маршрут до 70</div><h2>Следующие вехи</h2></div>' +
      '<div class="head-note">' + groups.length + " " + plural(groups.length, ["рубеж", "рубежа", "рубежей"]) + " впереди</div></div>" +
      '<div class="ms-list">' + cards + "</div>" + (more ? '<div class="ms-more">' + more + "</div>" : "");
  }

  function renderNotes() {
    const hero = getHero();
    const hs = getHeroState(hero.id);
    $("#notesCard").innerHTML = '<div class="card-head"><div><div class="eyebrow">личный журнал</div><h2>Заметки по герою</h2></div>' +
      '<div class="save-state" id="saveState">сохранено в браузере</div></div>' +
      '<label class="sr-only" for="notesArea">Заметки по герою ' + esc(hero.name) + "</label>" +
      '<textarea id="notesArea" class="notes-area" maxlength="8000" placeholder="Что взять в следующий заход, где остановился, что фармить, какие предметы искать...">' + esc(hs.notes) + "</textarea>" +
      '<div class="notes-foot">Текст сохраняется автоматически в этом браузере и попадает в экспорт.</div>';
  }

  function renderFollower() {
    const hero = getHero();
    const lvl = getHeroState(hero.id).level;
    const f = DATA.follower;
    const after = lvl >= 70;
    $("#followerCard").innerHTML = '<div class="card-head"><div><div class="eyebrow">' + (after ? "пора менять" : "до 70") + '</div><h2>Соратник · ' + esc(f.name) + "</h2></div>" +
      '<span class="follower-icon">' + icon("follower", 26) + "</span></div>" +
      '<p class="lead">' + esc(f.pitch) + "</p>" +
      '<div class="follower-skills">' + f.skills.map(function (s) {
        return '<div class="follower-skill"><span class="fs-level">' + s.level + '</span><div><span class="fs-name">' + esc(s.name) + '</span><span class="fs-note">' + esc(s.note) + "</span></div></div>";
      }).join("") + "</div>" +
      '<div class="callout"><strong>Экипировка:</strong> ' + esc(f.gear) + "</div>" +
      '<div class="callout quiet">' + esc(f.rest) + "</div>" +
      '<div class="callout ' + (after ? "accent" : "quiet") + '">' + esc((after ? "70-й уровень: " : "После 70-го: ") + f.after70) + "</div>" +
      '<div class="micro">' + esc(f.group) + "</div>";
  }

  function renderGear() {
    const cls = getClass(getHero());
    $("#gearCard").innerHTML = '<div class="card-head"><div><div class="eyebrow">под класс</div><h2>Экипировка</h2></div>' +
      '<div class="stat-chips"><span class="stat-chip">' + esc(cls.stat) + '</span><span class="stat-chip">' + esc(cls.resource) + "</span></div></div>" +
      '<div class="gear-list">' + cls.gear.map(function (g) {
        return '<div class="gear-item"><div class="gear-title">' + esc(g.title) + '</div><div class="gear-text">' + esc(g.text) + "</div></div>";
      }).join("") + "</div>";
  }

  function renderTips() {
    const cls = getClass(getHero());
    $("#tipsCard").innerHTML = '<div class="card-head"><div><div class="eyebrow">опыт</div><h2>Подсказки</h2></div></div>' +
      '<ul class="tips-list">' + cls.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
      '<div class="callout quiet">Держи сложность, на которой пачка умирает за 2–3 удара: на «Эксперте» +100% опыта, но медленные киллы съедают выгоду.</div>' +
      '<button type="button" class="btn ghost small wide" data-action="help">Открыть общую шпаргалку</button>';
  }

  function renderHelp() {
    $("#helpBody").innerHTML = DATA.help.map(function (sec) {
      return '<section class="help-section"><h3>' + esc(sec.title) + "</h3><ul>" +
        sec.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></section>";
    }).join("");
  }

  function renderAll() {
    applyAccent();
    renderSidebar();
    renderCampaign();
    renderHeroHeader();
    renderBuild();
    renderPassives();
    renderMilestones();
    renderNotes();
    renderFollower();
    renderGear();
    renderTips();
  }

  function renderDynamic() {
    applyAccent();
    renderSidebar();
    updateLevelUI();
    renderBuild();
    renderPassives();
    renderMilestones();
    renderFollower();
  }

  function showToast(text) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(function () { el.classList.remove("show"); }, 4500);
  }

  function announceUnlocks(cls, lvl) {
    const unlocks = collectUnlocksAt(cls, lvl);
    if (unlocks.length) {
      showToast("Уровень " + lvl + ": " + unlocks.map(function (u) { return u.slot + " — " + u.text; }).join(" · "));
    } else if (lvl === 70) {
      showToast("Уровень 70: прокачка завершена, 4-й слот пассивок открыт");
    }
  }

  function setLevel(value, announce) {
    const hero = getHero();
    const hs = getHeroState(hero.id);
    let next = Math.round(Number(value));
    if (!Number.isFinite(next)) next = hs.level;
    next = clamp(next, 1, 70);
    const changed = next !== hs.level;
    hs.level = next;
    save();
    renderDynamic();
    if (announce && changed) announceUnlocks(getClass(hero), next);
  }

  function setHero(id) {
    if (!state.heroes[id] || state.activeId === id) return;
    state.activeId = id;
    ui.showAllMilestones = false;
    save();
    renderAll();
    if (window.matchMedia("(max-width: 980px)").matches) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function setAct(act) {
    const hero = getHero();
    const hs = getHeroState(hero.id);
    const next = clamp(Math.round(Number(act)), 1, 5);
    if (hs.act === next) return;
    hs.act = next;
    save();
    renderAll();
    showToast(hero.name + " → " + DATA.acts[next].title + " · " + DATA.acts[next].subtitle);
  }

  function exportState() {
    const payload = { app: "sanctuary-guide", version: 1, exportedAt: new Date().toISOString(), state: state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sanctuary-guide-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast("Экспорт сохранён в JSON");
  }

  function handleImport(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result));
        const src = parsed && parsed.state ? parsed.state : parsed;
        if (!src || typeof src !== "object" || !src.heroes) throw new Error("bad file");
        const next = makeDefaultState();
        DATA.characters.forEach(function (c) {
          const h = src.heroes[c.id];
          if (!h || typeof h !== "object") return;
          next.heroes[c.id].level = clamp(Math.round(Number(h.level) || c.level), 1, 70);
          next.heroes[c.id].act = clamp(Math.round(Number(h.act) || c.act), 1, 5);
          next.heroes[c.id].notes = typeof h.notes === "string" ? h.notes.slice(0, 8000) : "";
        });
        if (typeof src.activeId === "string" && next.heroes[src.activeId]) next.activeId = src.activeId;
        state = next;
        ui.showAllMilestones = false;
        save();
        renderAll();
        showToast("Состояние загружено из файла");
      } catch (err) {
        showToast("Не удалось прочитать файл экспорта");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function resetAll() {
    if (!window.confirm("Сбросить уровни, акты и заметки всех героев к исходным?")) return;
    state = makeDefaultState();
    ui.showAllMilestones = false;
    save();
    renderAll();
    showToast("Состояние сброшено");
  }

  function openHelp() {
    const modal = $("#helpModal");
    modal.hidden = false;
    document.body.classList.add("modal-open");
    const close = $("[data-action='close-help']", modal);
    if (close) close.focus();
  }

  function closeHelp() {
    const modal = $("#helpModal");
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  document.addEventListener("click", function (e) {
    const heroBtn = e.target.closest("[data-hero]");
    if (heroBtn) {
      setHero(heroBtn.getAttribute("data-hero"));
      return;
    }
    const actBtn = e.target.closest("[data-act]");
    if (actBtn) {
      setAct(actBtn.getAttribute("data-act"));
      return;
    }
    const stepBtn = e.target.closest("[data-level-step]");
    if (stepBtn) {
      const hs = getHeroState(getHero().id);
      setLevel(hs.level + Number(stepBtn.getAttribute("data-level-step")), true);
      return;
    }
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.getAttribute("data-action");
    if (action === "toggle-milestones") {
      ui.showAllMilestones = !ui.showAllMilestones;
      renderMilestones();
    } else if (action === "help") {
      openHelp();
    } else if (action === "close-help") {
      closeHelp();
    } else if (action === "export") {
      exportState();
    } else if (action === "import") {
      const input = $("#importFile");
      if (input) input.click();
    } else if (action === "reset") {
      resetAll();
    }
  });

  document.addEventListener("input", function (e) {
    const t = e.target;
    if (t.matches("[data-level-range]")) {
      setLevel(t.value, false);
    } else if (t.matches("#notesArea")) {
      const hero = getHero();
      state.heroes[hero.id].notes = t.value.slice(0, 8000);
      save();
      const st = $("#saveState");
      if (st) {
        st.textContent = "сохранение…";
        clearTimeout(ui.noteTimer);
        ui.noteTimer = setTimeout(function () {
          const cur = $("#saveState");
          if (cur) cur.textContent = "сохранено в браузере";
        }, 450);
      }
    }
  });

  document.addEventListener("change", function (e) {
    const t = e.target;
    if (t.matches("[data-level-range]")) {
      const hero = getHero();
      announceUnlocks(getClass(hero), getHeroState(hero.id).level);
    } else if (t.matches("[data-level-input]")) {
      setLevel(t.value, true);
    } else if (t.matches("#importFile")) {
      handleImport(t.files && t.files[0]);
      t.value = "";
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      const modal = $("#helpModal");
      if (modal && !modal.hidden) closeHelp();
    }
  });

  renderHelp();
  renderAll();
})();
