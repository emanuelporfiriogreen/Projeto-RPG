import {
  db,
  doc,
  getDoc,
  collection,
  onSnapshot,
  setDoc,
  deleteDoc,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit
} from "./firebase.js";
import {
  SKILL_DEFS,
  ORIGINS,
  RITUALS_BY_CIRCLE,
  WEAPON_CATALOG,
  CLASS_POWERS_CATALOG,
  PARANORMAL_POWERS,
  ITEMS_BY_CATEGORY
} from "./data.js";
import { createDefaultAgent, recalculateOrigin } from "./origin-engine.js";
import {
  effectiveCritThreshold,
  rollAttributePool,
  rollSkillPool,
  rollDamageFormula
} from "./dice-engine.js";

let gateMode = "enter";
let roomId = null;
let userRole = null;
let agents = [];
let activeId = localStorage.getItem("ordem_active_agent") || null;
let combatants = [];
let unsubs = [];
let rollsUnsub = null;
let selectedCircle = "1º";
let ritualCatalogOpen = false;
let powerCatalogOpen = false;
let selectedPowerNex = 5;
let itemCatalogOpen = false;
let selectedItemCategory = "Operacionais";
let latestRollsSnap = null;

function escHtml(v) {
  if (v === null || v === undefined) return "";
  return String(v)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function showToast(msg) {
  let el = document.getElementById("toastBanner");
  if (!el) {
    el = document.createElement("div");
    el.id = "toastBanner";
    el.className = "toast-banner";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2800);
}

function isGM() { return userRole === "gm"; }

function setStatus(state, label) {
  const dot = document.getElementById("statusDot");
  const text = document.getElementById("statusText");
  const pill = document.getElementById("statusPill");
  if (dot) dot.className = "dot" + (state === "online" ? " online" : state === "error" ? " error" : "");
  if (text) text.textContent = label;
  if (pill) pill.title = label;
}

function showAlert(msg) {
  const el = document.getElementById("gateAlert");
  if (!el) return;
  el.className = "gate-alert err";
  el.textContent = msg;
}

function clearAlert() {
  const el = document.getElementById("gateAlert");
  if (!el) return;
  el.className = "gate-alert";
  el.textContent = "";
}

window.setGateMode = (mode) => {
  gateMode = mode;
  clearAlert();
  document.getElementById("modeEnterBtn").classList.toggle("active", mode === "enter");
  document.getElementById("modeCreateBtn").classList.toggle("active", mode === "create");
  document.getElementById("confirmPassWrap").style.display = mode === "create" ? "flex" : "none";
  document.getElementById("gateRoomPassConfirm").required = mode === "create";

  if (mode === "enter") {
    document.getElementById("gateTitle").textContent = "Entrar na Mesa";
    document.getElementById("gateSubtitle").textContent = "Digite o ID e a senha de uma mesa já existente para escolher seu papel e agente.";
    document.getElementById("gateSubmitBtn").textContent = "Continuar";
  } else {
    document.getElementById("gateTitle").textContent = "Criar Nova Mesa";
    document.getElementById("gateSubtitle").textContent = "Escolha um ID único e defina uma senha para proteger a sua mesa.";
    document.getElementById("gateSubmitBtn").textContent = "Criar Mesa";
  }
};

function sanitizeId(raw) { return (raw || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-"); }

async function hashPassword(pass) {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(pass);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  return "plain_" + btoa(unescape(encodeURIComponent(pass)));
}

function activeAgent() { return agents.find(a => a.id === activeId) || agents[0]; }

function populateOriginSelect() {
  const sel = document.getElementById("f_origin");
  if (!sel) return;
  sel.innerHTML = ORIGINS.map(o => `<option value="${escHtml(o.name)}">${escHtml(o.name || "Sem Origem")}</option>`).join("");
}

window.applyOrigin = async (originName) => {
  const ag = activeAgent();
  if (!ag) return;
  ag.origin = originName;
  ag.originChosenSkills = [];
  recalculateOrigin(ag);
  renderAll();
  await saveAgentToCloud(ag);
};

window.updateNex = async (val) => {
  const ag = activeAgent();
  if (!ag) return;
  ag.nex = Math.min(99, Math.max(5, Number(val) || 5));
  recalculateOrigin(ag);
  renderAll();
  await saveAgentToCloud(ag);
};

window.toggleOriginSkillChoice = async (skillName, checked) => {
  const ag = activeAgent();
  if (!ag) return;
  const orig = ORIGINS.find(o => o.name === (ag.origin || ""));
  const limit = Number(orig?.choiceCount) || 0;
  const current = new Set(ag.originChosenSkills || []);
  if (checked) {
    if (current.size >= limit) return;
    current.add(skillName);
  } else {
    current.delete(skillName);
  }
  ag.originChosenSkills = Array.from(current);
  recalculateOrigin(ag);
  renderAll();
  await saveAgentToCloud(ag);
};

function renderOriginSkillPicker(ag) {
  const box = document.getElementById("originSkillPicker");
  const opts = document.getElementById("originChoiceOptions");
  const hint = document.getElementById("originChoiceHint");
  if (!box || !opts || !hint) return;

  const orig = ORIGINS.find(o => o.name === (ag.origin || ""));
  const pool = orig?.choicePool || [];
  const limit = Number(orig?.choiceCount) || 0;

  if (!orig || limit <= 0 || pool.length === 0) {
    box.style.display = "none";
    opts.innerHTML = "";
    return;
  }

  ag.originChosenSkills = Array.isArray(ag.originChosenSkills) ? ag.originChosenSkills : [];
  box.style.display = "flex";
  hint.textContent = `Selecione ${limit} (${ag.originChosenSkills.length}/${limit})`;

  opts.innerHTML = pool.map(skillName => {
    const checked = ag.originChosenSkills.includes(skillName);
    const disabled = !checked && ag.originChosenSkills.length >= limit;
    return `
      <label class="origin-choice-chip">
        <input type="checkbox" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""}
          onchange="toggleOriginSkillChoice('${escHtml(skillName)}', this.checked)">
        <span>${escHtml(skillName)}</span>
      </label>
    `;
  }).join("");
}

function syncRitualCatalogVisibility() {
  const box = document.getElementById("ritualCatalogBox");
  const btn = document.getElementById("toggleRitualCatalogBtn");
  if (box) box.style.display = ritualCatalogOpen ? "flex" : "none";
  if (btn) btn.textContent = ritualCatalogOpen ? "✕ Fechar Rituais" : "+ Adicionar Ritual";
}
window.toggleRitualCatalog = () => { ritualCatalogOpen = !ritualCatalogOpen; syncRitualCatalogVisibility(); if (ritualCatalogOpen) renderRitualCatalog(); };
window.closeRitualCatalog = () => { ritualCatalogOpen = false; syncRitualCatalogVisibility(); };
window.selectCircle = (circle, btn) => {
  selectedCircle = circle;
  document.querySelectorAll("#circleFilterBar .circle-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderRitualCatalog();
};

function renderRitualCatalog() {
  const grid = document.getElementById("ritualCatalogGrid");
  if (!grid) return;
  const list = RITUALS_BY_CIRCLE[selectedCircle] || [];
  grid.innerHTML = list.map((r, idx) => `
    <div class="catalog-card">
      <div>
        <strong>${escHtml(r.name)}</strong>
        <small class="mono" style="margin-top:2px;">${escHtml(selectedCircle)} Círculo • ${escHtml(r.element)} • ${escHtml(r.cost)}${r.damage ? " • " + escHtml(r.damage) : ""}</small>
        <small style="margin-top:4px;">${escHtml(r.desc)}</small>
      </div>
      <button type="button" class="btn btn-sm btn-crimson" onclick="addCatalogRitual('${escHtml(selectedCircle)}', ${idx})">+ Adicionar</button>
    </div>
  `).join("");
}

window.addCatalogRitual = async (circle, idx) => {
  const ag = activeAgent();
  const item = (RITUALS_BY_CIRCLE[circle] || [])[idx];
  if (!ag || !item) return;
  ag.rituals = ag.rituals || [];
  ag.rituals.push({ name: item.name, element: item.element, circle, cost: item.cost, exec: "Padrão", range: "Curto", damage: item.damage || "", desc: item.desc || "" });
  ritualCatalogOpen = false;
  syncRitualCatalogVisibility();
  renderAll();
  await saveAgentToCloud(ag);
};

function syncPowerCatalogVisibility() {
  const box = document.getElementById("powerCatalogBox");
  const btn = document.getElementById("togglePowerCatalogBtn");
  if (box) box.style.display = powerCatalogOpen ? "flex" : "none";
  if (btn) btn.textContent = powerCatalogOpen ? "✕ Fechar Habilidades" : "+ Adicionar Habilidade";
}

window.togglePowerCatalog = () => {
  const ag = activeAgent();
  if (!powerCatalogOpen && ag) {
    const n = Number(ag.nex) || 5;
    selectedPowerNex = n >= 40 ? 40 : n >= 25 ? 25 : n >= 15 ? 15 : n >= 10 ? 10 : 5;
    document.querySelectorAll("#powerNexFilterBar .circle-btn").forEach(b => {
      b.classList.toggle("active", b.textContent.includes(selectedPowerNex === 40 ? "40%+" : `${selectedPowerNex}%`));
    });
  }
  powerCatalogOpen = !powerCatalogOpen;
  syncPowerCatalogVisibility();
  if (powerCatalogOpen) renderPowerCatalog();
};

window.closePowerCatalog = () => { powerCatalogOpen = false; syncPowerCatalogVisibility(); };

window.selectPowerNex = (nexBucket, btn) => {
  selectedPowerNex = Number(nexBucket) || 5;
  document.querySelectorAll("#powerNexFilterBar .circle-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderPowerCatalog();
};

function matchesExactNexBucket(reqNex, bucket) {
  const n = Number(reqNex) || 5;
  if (bucket === 40) return n >= 40;
  if (bucket === 25) return n >= 20 && n < 40;
  if (bucket === 15) return n >= 15 && n < 20;
  if (bucket === 10) return n >= 10 && n < 15;
  return n <= 5;
}

function getExactNexPowers(ag) {
  const classList = (CLASS_POWERS_CATALOG[ag?.class] || []).map(p => ({ ...p, group: ag?.class || "Classe" }));
  const paraList = (PARANORMAL_POWERS || []).map(p => ({ ...p, group: "Paranormal" }));
  return [...classList, ...paraList].filter(p => matchesExactNexBucket(p.nex, selectedPowerNex));
}

function renderPowerCatalog() {
  const ag = activeAgent();
  const grid = document.getElementById("powerCatalogGrid");
  if (!ag || !grid) return;
  const list = getExactNexPowers(ag);
  grid.innerHTML = list.length
    ? list.map((p, idx) => `
      <div class="catalog-card">
        <div>
          <strong>${escHtml(p.name)}</strong>
          <small class="mono" style="margin-top:2px;">${escHtml(p.source || p.group)} • NEX ${escHtml(p.nex || selectedPowerNex)}% • ${p.peCost ? escHtml(p.peCost) + " PE" : "Passivo"}</small>
          <small style="margin-top:4px;">${escHtml(p.desc || "")}</small>
        </div>
        <button type="button" class="btn btn-sm btn-crimson" onclick="addCatalogPower(${idx})">+ Adicionar</button>
      </div>
    `).join("")
    : `<p class="panel-hint">Nenhuma habilidade para NEX ${selectedPowerNex}%.</p>`;
}

window.addCatalogPower = async (idx) => {
  const ag = activeAgent();
  const item = getExactNexPowers(ag)?.[idx];
  if (!ag || !item) return;
  ag.powers = ag.powers || [];
  ag.powers.push({ name: item.name, source: item.source || item.group || "Classe", peCost: Number(item.peCost) || 0, desc: item.desc || "" });
  powerCatalogOpen = false;
  syncPowerCatalogVisibility();
  renderAll();
  await saveAgentToCloud(ag);
};

window.usePowerPE = async (idx) => {
  const ag = activeAgent();
  const p = ag && ag.powers && ag.powers[idx];
  if (!p) return;
  const cost = Math.max(0, Number(p.peCost) || 0);
  if (cost === 0) return;
  if ((Number(ag.peCur) || 0) < cost) { showToast("PE insuficiente."); return; }
  ag.peCur = (Number(ag.peCur) || 0) - cost;
  await publishRoll(`Poder: ${p.name}`, -cost, `Custo de PE (-${cost} PE)`);
  renderAll();
  await saveAgentToCloud(ag);
};

function syncItemCatalogVisibility() {
  const box = document.getElementById("itemCatalogBox");
  const btn = document.getElementById("toggleItemCatalogBtn");
  if (box) box.style.display = itemCatalogOpen ? "flex" : "none";
  if (btn) btn.textContent = itemCatalogOpen ? "✕ Fechar Itens" : "+ Adicionar Item";
}
window.toggleItemCatalog = () => { itemCatalogOpen = !itemCatalogOpen; syncItemCatalogVisibility(); if (itemCatalogOpen) renderItemCatalog(); };
window.closeItemCatalog = () => { itemCatalogOpen = false; syncItemCatalogVisibility(); };
window.selectItemCategory = (category, btn) => {
  selectedItemCategory = category;
  document.querySelectorAll("#itemCategoryBar .circle-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderItemCatalog();
};

function getItemsForCategory(category) {
  if (category === "Armas") {
    return (WEAPON_CATALOG || []).map(w => ({ name: w.name, cat: "I", spaces: 1, desc: `${w.formula} • Margem ${w.critRange} • x${w.critMult}` }));
  }
  return ITEMS_BY_CATEGORY[category] || [];
}

function renderItemCatalog() {
  const grid = document.getElementById("itemCatalogGrid");
  if (!grid) return;
  const list = getItemsForCategory(selectedItemCategory);
  grid.innerHTML = list.map((it, idx) => `
    <div class="catalog-card">
      <div>
        <strong>${escHtml(it.name)}</strong>
        <small class="mono" style="margin-top:2px;">${escHtml(selectedItemCategory)} • Cat. ${escHtml(it.cat)} • ${escHtml(it.spaces)} esp.</small>
        <small style="margin-top:4px;">${escHtml(it.desc || "")}</small>
      </div>
      <button type="button" class="btn btn-sm btn-crimson" onclick="addCatalogItem(${idx})">+ Adicionar</button>
    </div>
  `).join("");
}

window.addCatalogItem = async (idx) => {
  const ag = activeAgent();
  const item = getItemsForCategory(selectedItemCategory)?.[idx];
  if (!ag || !item) return;
  ag.inventory = ag.inventory || [];
  ag.inventory.push({ name: item.name, cat: item.cat || "I", spaces: Number(item.spaces) || 1, desc: item.desc || "" });
  itemCatalogOpen = false;
  syncItemCatalogVisibility();
  renderAll();
  await saveAgentToCloud(ag);
};

function renderOriginSummary(ag) {
  const box = document.getElementById("originSummary");
  if (!box) return;
  const orig = ORIGINS.find(o => o.name === (ag.origin || ""));
  if (!orig || !orig.name) {
    box.innerHTML = `<span>Escolha uma <strong>Origem</strong> para aplicar perícias treinadas (+5), bônus de status/NEX e poder.</span>`;
    return;
  }
  const skText = orig.skills && orig.skills.length ? `Perícias (+5): <strong>${escHtml(orig.skills.join(", "))}</strong>` : `Perícias livres`;
  box.innerHTML = `<span><strong>${escHtml(orig.name)}</strong> • ${skText} • Poder: <strong>${escHtml(orig.power)}</strong></span><span class="panel-hint">${escHtml(orig.desc)}</span>`;
}

async function saveAgentToCloud(ag) {
  if (!ag || !db || !roomId) return;
  try { await setDoc(doc(db, "mesas", roomId, "agentes", ag.id), ag); setStatus("online", "Sincronizado"); }
  catch (_) { setStatus("error", "Erro ao salvar"); }
}

async function saveCombatantsToCloud() {
  if (!db || !roomId || !isGM()) return;
  try { await setDoc(doc(db, "mesas", roomId, "estado", "combate"), { list: combatants }); setStatus("online", "Sincronizado"); }
  catch (_) { setStatus("error", "Erro no combate"); }
}

function clearSubs() {
  unsubs.forEach(fn => { try { if (typeof fn === "function") fn(); } catch (_) {} });
  unsubs = [];
  if (typeof rollsUnsub === "function") { try { rollsUnsub(); } catch (_) {} rollsUnsub = null; }
}

function showRoleScreen(cleanId, passHash) {
  roomId = cleanId;
  localStorage.setItem("ordem_room_id", cleanId);
  localStorage.setItem("ordem_room_pass_hash", passHash);
  document.getElementById("roleRoomLabel").textContent = cleanId;
  document.getElementById("gateScreen").style.display = "none";
  document.getElementById("workspace").classList.remove("active");
  document.getElementById("roleScreen").style.display = "flex";
}

window.selectRole = (role) => { userRole = role; localStorage.setItem("ordem_user_role", role); document.getElementById("roleScreen").style.display = "none"; openWorkspace(); };

window.backToRoleSelect = () => {
  clearSubs(); userRole = null; localStorage.removeItem("ordem_user_role");
  document.getElementById("workspace").classList.remove("active");
  document.getElementById("roleRoomLabel").textContent = roomId || "-";
  document.getElementById("roleScreen").style.display = "flex";
};

function applyRolePermissions() {
  const gm = isGM();
  const badge = document.getElementById("currentRoleBadge");
  badge.textContent = gm ? "Mestre" : "Jogador";
  badge.className = gm ? "role-badge-gm" : "role-badge-player";
  document.getElementById("gmTabBtn").style.display = gm ? "inline-flex" : "none";
  document.getElementById("createAgentBtn").style.display = gm ? "inline-flex" : "none";
  document.getElementById("exportBtn").style.display = gm ? "inline-flex" : "none";
  document.getElementById("importBtn").style.display = gm ? "inline-flex" : "none";
  document.getElementById("clearLogBtn").style.display = gm ? "inline-flex" : "none";
  document.getElementById("rollPanelTitle").textContent = gm ? "Rolagens da Mesa" : "Minhas Rolagens";
  const activeTab = document.querySelector(".tab-pane.active");
  if (!gm && activeTab && activeTab.id === "tab_gm") switchTab("skills", document.querySelector(".tab-trigger"));
}

function openWorkspace() {
  populateOriginSelect(); renderRitualCatalog(); initWeaponCatalogSelect(); applyRolePermissions();
  document.getElementById("activeRoomLabel").textContent = roomId;
  document.getElementById("workspace").classList.add("active");
  startListeners();
}

window.submitGate = async (ev) => {
  if (ev?.preventDefault) ev.preventDefault();
  if (!db) return showAlert("Falha ao inicializar o Firestore.");
  const cleanId = sanitizeId(document.getElementById("gateRoomId").value);
  const pass = document.getElementById("gateRoomPass").value;
  const passConfirm = document.getElementById("gateRoomPassConfirm").value;
  if (!cleanId || cleanId.length < 2) return showAlert("Use um ID de mesa com pelo menos 2 caracteres.");
  if (!pass || pass.length < 3) return showAlert("A senha precisa ter pelo menos 3 caracteres.");
  const btn = document.getElementById("gateSubmitBtn");
  btn.disabled = true; clearAlert();
  try {
    const metaRef = doc(db, "mesas", cleanId, "meta", "acesso");
    const metaSnap = await getDoc(metaRef);
    const pHash = await hashPassword(pass);
    if (gateMode === "create") {
      if (pass !== passConfirm) return showAlert("As senhas não coincidem.");
      if (metaSnap.exists()) return showAlert("Já existe uma mesa com esse ID.");
      await setDoc(metaRef, { passHash: pHash, createdAt: Date.now() });
      showRoleScreen(cleanId, pHash);
    } else {
      if (!metaSnap.exists()) return showAlert("Mesa não encontrada.");
      if (metaSnap.data()?.passHash && metaSnap.data().passHash !== pHash) return showAlert("Senha incorreta.");
      showRoleScreen(cleanId, pHash);
    }
  } catch (err) { showAlert("Erro ao acessar o Firestore: " + (err?.code || err?.message || "")); }
  finally { btn.disabled = false; }
};

window.leaveRoom = () => {
  clearSubs(); localStorage.removeItem("ordem_room_id"); localStorage.removeItem("ordem_room_pass_hash"); localStorage.removeItem("ordem_user_role");
  roomId = null; userRole = null; agents = []; combatants = []; latestRollsSnap = null;
  document.getElementById("workspace").classList.remove("active");
  document.getElementById("roleScreen").style.display = "none";
  document.getElementById("gateScreen").style.display = "flex";
  setGateMode("enter");
};

function renderRollsLog() {
  const log = document.getElementById("diceLog");
  if (!log || !latestRollsSnap) return;
  log.innerHTML = "";
  const gm = isGM();
  const myAgentId = activeId;
  const curAg = activeAgent();
  latestRollsSnap.forEach(d => {
    const r = d.data() || {};
    if (!gm && !(r.role === "player" && (r.agentId === myAgentId || (!r.agentId && curAg && r.author === curAg.name)))) return;
    const card = document.createElement("div");
    card.className = "log-card" + (r.crit ? " crit" : "") + (r.fumble ? " fumble" : "");
    card.innerHTML = `<div class="log-meta"><span>${escHtml(r.author || "Agente")}</span><span class="mono">${escHtml(r.time || "")}</span></div><div class="log-action">${escHtml(r.label || "Rolagem")}</div><div class="log-value mono">${escHtml(r.total ?? 0)}</div><div class="log-formula mono">${escHtml(r.detail || "")}</div>`;
    log.appendChild(card);
  });
}

function startListeners() {
  clearSubs(); setStatus("connecting", "Conectando");
  const unsubAgents = onSnapshot(collection(db, "mesas", roomId, "agentes"), async (snap) => {
    setStatus("online", "Online");
    const list = []; snap.forEach(d => list.push(d.data()));
    list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    if (!list.length) {
      const first = createDefaultAgent("Agente 01");
      agents = [first]; activeId = first.id; localStorage.setItem("ordem_active_agent", activeId);
      renderAll(); await saveAgentToCloud(first); return;
    }
    agents = list;
    if (!activeId || !agents.find(a => a.id === activeId)) { activeId = agents[0].id; localStorage.setItem("ordem_active_agent", activeId); }
    renderAll();
    renderRollsLog();
  }, () => setStatus("error", "Erro"));
  unsubs.push(unsubAgents);

  if (isGM()) {
    unsubs.push(onSnapshot(doc(db, "mesas", roomId, "estado", "combate"), (snap) => {
      combatants = snap.exists() ? (snap.data()?.list || []) : [];
      renderGM();
    }));
  }

  const qRolls = query(collection(db, "mesas", roomId, "rolagens"), orderBy("ts", "desc"), limit(50));
  rollsUnsub = onSnapshot(qRolls, (snap) => {
    latestRollsSnap = snap;
    renderRollsLog();
  });
}

function initWeaponCatalogSelect() {
  const sel = document.getElementById("weaponCatalogSelect");
  if (!sel) return;
  sel.innerHTML = WEAPON_CATALOG.map((w, i) => `<option value="${i}">${escHtml(w.name)} (${escHtml(w.formula)} • ${escHtml(w.critRange)}/x${escHtml(w.critMult)})</option>`).join("");
  syncWeaponPreview();
}
window.syncWeaponPreview = () => {
  const idx = Number(document.getElementById("weaponCatalogSelect").value || 0);
  const w = WEAPON_CATALOG[idx] || WEAPON_CATALOG[0];
  document.getElementById("weaponCatalogInfo").textContent = `${w.formula} • Margem ${w.critRange} • x${w.critMult}`;
};
window.addWeaponFromCatalog = async () => {
  const ag = activeAgent(); const w = WEAPON_CATALOG[Number(document.getElementById("weaponCatalogSelect").value || 0)];
  if (!ag || !w) return;
  ag.damages = ag.damages || [];
  ag.damages.push({ name: w.name, formula: w.formula, critRange: w.critRange, critMult: w.critMult, type: w.type });
  renderAll(); await saveAgentToCloud(ag);
};
window.addAllWeaponsToAgent = async () => {
  const ag = activeAgent(); if (!ag) return;
  ag.damages = WEAPON_CATALOG.map(w => ({ name: w.name, formula: w.formula, critRange: w.critRange, critMult: w.critMult, type: w.type }));
  renderAll(); await saveAgentToCloud(ag);
};

function detectWeaponSkill(weapon) {
  const txt = `${weapon?.name || ""} ${weapon?.type || ""}`.toLowerCase();
  return /pistola|revólver|revolver|fuzil|rifle|espingarda|submetralhadora|metralhadora|arco|besta|balestra|shuriken|dardo|arma de fogo|balístico|balistico/.test(txt) ? "Pontaria" : "Luta";
}
function getWeaponAutoDamageFormula(ag, weapon) {
  const base = (weapon?.formula || "").trim();
  if (!base) return "";
  if (detectWeaponSkill(weapon) === "Luta" && !/[+-]\s*\d+$/.test(base)) {
    const forMod = Number(ag?.attrs?.FOR) || 0;
    if (forMod !== 0) return `${base}${forMod >= 0 ? "+" : ""}${forMod}`;
  }
  return base;
}
window.rollDamage = async (formula, label, opts = {}) => {
  const rolled = rollDamageFormula(formula, label, opts);
  if (!rolled) { showToast("Use formato como 2d6+3 ou 1d8"); return; }
  await publishRoll(rolled.label, rolled.total, rolled.detail, rolled.crit, rolled.fumble);
};
window.rollWeaponHit = async (idx) => {
  const ag = activeAgent(); const item = ag?.damages?.[idx]; if (!item) return;
  const skill = detectWeaponSkill(item);
  await rollSkill(skill, 0, `Acerto (${skill}) — ${item.name}`);
};
window.rollWeaponDamageCard = async (idx, isCrit = false) => {
  const ag = activeAgent(); const item = ag?.damages?.[idx]; if (!item) return;
  const formula = getWeaponAutoDamageFormula(ag, item);
  if (!formula) { showToast("Cadastre uma fórmula de dano."); return; }
  await rollDamage(formula, item.name, { isCrit, critMult: Number(item.critMult) || 2, critRange: Number(item.critRange) || 20, threatBonus: 0 });
};

window.createAgent = async () => {
  if (!isGM()) { showToast("Apenas o Mestre pode criar novas fichas."); return; }
  const ag = createDefaultAgent("Agente " + (agents.length + 1));
  agents.push(ag); activeId = ag.id; localStorage.setItem("ordem_active_agent", activeId);
  renderAll(); await saveAgentToCloud(ag);
};
window.deleteAgent = async (id, e) => {
  e.stopPropagation();
  if (!isGM() || agents.length <= 1 || !confirm("Remover esta ficha?")) return;
  agents = agents.filter(a => a.id !== id);
  if (activeId === id) activeId = agents[0]?.id || null;
  renderAll();
  if (db && roomId) {
    try { await deleteDoc(doc(db, "mesas", roomId, "agentes", id)); }
    catch (_) { setStatus("error", "Erro ao remover"); }
  }
};
window.selectAgent = (id) => { activeId = id; localStorage.setItem("ordem_active_agent", id); renderAll(); if (!isGM()) renderRollsLog(); };

window.updateField = async (key, val) => { const ag = activeAgent(); if (!ag) return; ag[key] = val; if (key === "class") recalculateOrigin(ag); renderAll(); await saveAgentToCloud(ag); };
window.updateAttr = async (attr, val) => { const ag = activeAgent(); if (!ag) return; ag.attrs = ag.attrs || {}; ag.attrs[attr] = Math.max(0, Number(val) || 0); if (attr === "VIG" || attr === "PRE") recalculateOrigin(ag); renderAll(); await saveAgentToCloud(ag); };
window.updateVital = async (key, val) => { const ag = activeAgent(); if (!ag) return; ag[key] = Number(val) || 0; if (["pvMax", "peMax", "sanMax"].includes(key)) ag.manualVitals = true; renderAll(); await saveAgentToCloud(ag); };
window.modVital = async (type, delta) => { const ag = activeAgent(); if (!ag) return; ag[type + "Cur"] = Math.max(0, (Number(ag[type + "Cur"]) || 0) + delta); renderAll(); await saveAgentToCloud(ag); };
window.updateSkill = async (name, field, val) => { const ag = activeAgent(); if (!ag) return; ag.skills = ag.skills || {}; ag.skills[name] = ag.skills[name] || { attr: "AGI", train: 0, bonus: 0 }; ag.skills[name][field] = val; renderAll(); await saveAgentToCloud(ag); };
window.editList = async (listName, idx, field, val) => { const ag = activeAgent(); if (!ag || !Array.isArray(ag[listName]) || !ag[listName][idx]) return; ag[listName][idx][field] = val; renderAll(); await saveAgentToCloud(ag); };
window.removeList = async (listName, idx) => { const ag = activeAgent(); if (!ag || !Array.isArray(ag[listName])) return; ag[listName].splice(idx, 1); renderAll(); await saveAgentToCloud(ag); };

window.addDamageEntry = async () => { const ag = activeAgent(); if (!ag) return; ag.damages = ag.damages || []; ag.damages.push({ name: "Novo Dano", formula: "1d8", critRange: 20, critMult: 2, type: "Impacto" }); renderAll(); await saveAgentToCloud(ag); };
window.addRitual = async () => { const ag = activeAgent(); if (!ag) return; ag.rituals = ag.rituals || []; ag.rituals.push({ name: "Novo Ritual", element: "Sangue", circle: selectedCircle, cost: "1 PE", exec: "Padrão", range: "Curto", damage: "2d6", desc: "" }); renderAll(); await saveAgentToCloud(ag); };
window.addPower = async () => { const ag = activeAgent(); if (!ag) return; ag.powers = ag.powers || []; ag.powers.push({ name: "Nova Habilidade", source: "Classe", peCost: 0, desc: "" }); renderAll(); await saveAgentToCloud(ag); };
window.addItem = async () => { const ag = activeAgent(); if (!ag) return; ag.inventory = ag.inventory || []; ag.inventory.push({ name: "Novo Item", cat: "I", spaces: 1, desc: "" }); renderAll(); await saveAgentToCloud(ag); };

window.addCombatant = async () => { if (!isGM()) return; combatants.push({ name: "Ameaça", init: 10, pvCur: 40, pvMax: 40, def: 15, notes: "" }); renderGM(); await saveCombatantsToCloud(); };
window.editCombatant = async (idx, field, val) => { if (!isGM() || !combatants[idx]) return; combatants[idx][field] = val; await saveCombatantsToCloud(); };
window.removeCombatant = async (idx) => { if (!isGM()) return; combatants.splice(idx, 1); renderGM(); await saveCombatantsToCloud(); };
window.sortInitiative = async () => { if (!isGM()) return; combatants.sort((a, b) => (Number(b.init) || 0) - (Number(a.init) || 0)); renderGM(); await saveCombatantsToCloud(); };

async function publishRoll(label, total, detail, crit = false, fumble = false) {
  const ag = activeAgent();
  const entry = {
    author: isGM() ? `Mestre (${ag ? ag.name : "Mesa"})` : (ag ? ag.name : "Jogador"),
    agentId: ag ? ag.id : null, role: userRole || "player", label, total, detail, crit, fumble,
    time: new Date().toTimeString().slice(0, 5), ts: Date.now()
  };
  if (db && roomId) {
    try { await addDoc(collection(db, "mesas", roomId, "rolagens"), entry); setStatus("online", "Sincronizado"); }
    catch (_) { setStatus("error", "Erro na rolagem"); }
  }
}

window.rollAttribute = async (attr) => { const ag = activeAgent() || { attrs: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 }, name: "Agente" }; const r = rollAttributePool(attr, ag.attrs?.[attr]); await publishRoll(r.label, r.total, r.detail, r.crit, r.fumble); };
window.rollSkill = async (skillName, extraBonus = 0, customLabel = null) => { const ag = activeAgent() || { attrs: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 }, skills: {}, name: "Agente" }; const r = rollSkillPool(ag, skillName, extraBonus, customLabel); await publishRoll(r.label, r.total, r.detail, r.crit, r.fumble); };
window.rollSelectedSkill = async () => { const s = document.getElementById("selectedSkillRoll").value; const e = Number(document.getElementById("extraSkillBonus").value) || 0; if (s) await rollSkill(s, e, e ? `${s} (${e >= 0 ? "+" + e : e})` : null); };
window.rollSelectedRitualSkill = async () => { const ag = activeAgent(); const rit = ag?.rituals?.[Number(document.getElementById("selectedRitualRoll").value)]; await rollSkill("Ocultismo", 0, rit ? `Acerto (Ocultismo) — ${rit.name}` : "Acerto (Ocultismo)"); };
window.rollSelectedRitualDamage = async () => { const ag = activeAgent(); const rit = ag?.rituals?.[Number(document.getElementById("selectedRitualRoll").value)]; const f = document.getElementById("ritualDamageFormula").value.trim() || rit?.damage || ""; if (!f) { showToast("Informe uma fórmula."); return; } await rollDamage(f, rit ? `Ritual: ${rit.name}` : `Dano Ritual (${f})`); };
window.rollCustom = async (qtd, faces) => { const rolls = Array.from({ length: qtd }, () => Math.floor(Math.random() * faces) + 1); const sum = rolls.reduce((a, b) => a + b, 0); await publishRoll(`${qtd}d${faces}`, sum, `[${rolls.join(", ")}]`, faces === 20 && sum === 20, faces === 20 && sum === 1); };
window.promptFormula = () => { const f = prompt("Fórmula (ex: 3d6+4):", "2d6+2"); if (f) rollDamage(f, `Fórmula (${f})`); };
window.clearLog = async () => { if (!isGM() || !confirm("Limpar rolagens da mesa?") || !db || !roomId) return; const snap = await getDocs(collection(db, "mesas", roomId, "rolagens")); snap.forEach(d => deleteDoc(d.ref)); };

function syncSelectors(ag) {
  const skillSel = document.getElementById("selectedSkillRoll");
  if (skillSel) { const prev = skillSel.value; skillSel.innerHTML = SKILL_DEFS.map(s => `<option value="${escHtml(s.name)}">${escHtml(s.name)} (${escHtml(s.attr)})</option>`).join(""); if (prev) skillSel.value = prev; }
  const ritSel = document.getElementById("selectedRitualRoll");
  if (ritSel) { const prev = ritSel.value; const rits = ag?.rituals || []; ritSel.innerHTML = rits.length ? rits.map((r, i) => `<option value="${i}">${escHtml(r.name)} (${escHtml(r.element)})</option>`).join("") : `<option value="">Sem ritual cadastrado</option>`; if (prev !== "" && rits[Number(prev)]) ritSel.value = prev; }
}

function renderAll() {
  const ag = activeAgent(); if (!ag) return; const gm = isGM();
  ag.attrs = ag.attrs || { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 };
  const list = document.getElementById("agentList"); list.innerHTML = "";
  agents.forEach(a => {
    const div = document.createElement("div"); div.className = "agent-card" + (a.id === ag.id ? " active" : ""); div.onclick = () => selectAgent(a.id);
    div.innerHTML = `<div><strong>${escHtml(a.name || "Sem Nome")}</strong><small>${escHtml(a.class)} • NEX ${escHtml(a.nex)}%</small></div>${gm ? `<button type="button" class="btn-ghost-danger mono" onclick="deleteAgent('${escHtml(a.id)}', event)">✕</button>` : ""}`;
    list.appendChild(div);
  });

  renderOriginSummary(ag); renderOriginSkillPicker(ag);
  ["name", "player", "origin", "class", "trail", "nex", "rank", "peTurn", "def", "block", "dodge", "move", "notes"].forEach(k => { const el = document.getElementById("f_" + k); if (el && document.activeElement !== el) el.value = ag[k] ?? ""; });
  ["AGI", "FOR", "INT", "PRE", "VIG"].forEach(a => { const el = document.getElementById("attr_" + a); if (el && document.activeElement !== el) el.value = ag.attrs[a] ?? 1; });
  ["pv", "pe", "san"].forEach(t => {
    const cur = ag[t + "Cur"] ?? 0; const max = Math.max(1, ag[t + "Max"] ?? 1);
    const elCur = document.getElementById("v_" + t + "Cur"); const elMax = document.getElementById("v_" + t + "Max");
    if (document.activeElement !== elCur) elCur.value = cur; if (document.activeElement !== elMax) elMax.value = ag[t + "Max"] ?? 1;
    document.getElementById("bar_" + t).style.width = Math.min(100, Math.max(0, (cur / max) * 100)) + "%";
    document.getElementById("badge_" + t).style.display = cur <= Math.floor(max / 2) ? "inline-block" : "none";
  });

  const sc = document.getElementById("skillsContainer"); sc.innerHTML = "";
  SKILL_DEFS.forEach(def => {
    const sk = ag.skills?.[def.name] || { attr: def.attr, train: 0, bonus: 0 };
    const total = Number(sk.train) + Number(sk.bonus);
    const row = document.createElement("div"); row.className = "skill-item";
    row.innerHTML = `<span class="skill-trigger" onclick="rollSkill('${escHtml(def.name)}')">${escHtml(def.name)}</span><select onchange="updateSkill('${escHtml(def.name)}','attr',this.value)">${["AGI","FOR","INT","PRE","VIG"].map(a => `<option value="${a}" ${sk.attr===a?"selected":""}>${a}</option>`).join("")}</select><select onchange="updateSkill('${escHtml(def.name)}','train',Number(this.value))"><option value="0" ${sk.train===0?"selected":""}>Destreinado</option><option value="5" ${sk.train===5?"selected":""}>Treinado +5</option><option value="10" ${sk.train===10?"selected":""}>Veterano +10</option><option value="15" ${sk.train===15?"selected":""}>Expert +15</option></select><input type="number" class="mono" value="${escHtml(sk.bonus)}" onchange="updateSkill('${escHtml(def.name)}','bonus',Number(this.value))"><span class="skill-mod mono">${total >= 0 ? "+" + total : total}</span>`;
    sc.appendChild(row);
  });

  const dc = document.getElementById("damageContainer"); dc.innerHTML = "";
  (ag.damages || []).forEach((d, i) => {
    const cRange = effectiveCritThreshold(d.critRange || 20, 0); const cMult = d.critMult || 2; const skill = detectWeaponSkill(d); const autoFormula = getWeaponAutoDamageFormula(ag, d);
    const card = document.createElement("div"); card.className = "entry-card";
    card.innerHTML = `<div class="entry-row"><input style="flex:2; min-width:140px; font-weight:600;" value="${escHtml(d.name)}" onchange="editList('damages',${i},'name',this.value)"><input class="mono" style="width:95px;" value="${escHtml(d.formula)}" onchange="editList('damages',${i},'formula',this.value)"><input type="number" class="mono" style="width:62px;" min="1" max="20" value="${escHtml(d.critRange || 20)}" onchange="editList('damages',${i},'critRange',Number(this.value))"><select class="mono" style="width:62px;" onchange="editList('damages',${i},'critMult',Number(this.value))"><option value="2" ${cMult===2?"selected":""}>x2</option><option value="3" ${cMult===3?"selected":""}>x3</option><option value="4" ${cMult===4?"selected":""}>x4</option></select><button type="button" class="btn btn-sm" title="Rolar ${escHtml(skill)} (auto)" onclick="rollWeaponHit(${i})">Acerto</button><span class="crit-pill mono">Margem ${cRange}</span><button type="button" class="btn btn-sm btn-crimson" title="Dano: ${escHtml(autoFormula)}" onclick="rollWeaponDamageCard(${i}, false)">Dano</button><button type="button" class="btn btn-sm" onclick="rollWeaponDamageCard(${i}, true)">Crítico</button><button type="button" class="btn-ghost-danger mono" onclick="removeList('damages',${i})">✕</button></div>`;
    dc.appendChild(card);
  });

  const rc = document.getElementById("ritualsContainer"); rc.innerHTML = "";
  const colors = { Sangue: "var(--sangue)", Morte: "var(--morte)", Energia: "var(--energia)", Conhecimento: "var(--conhecimento)", Medo: "var(--medo)" };
  (ag.rituals || []).forEach((r, i) => {
    const card = document.createElement("div"); card.className = "entry-card"; card.style.borderLeft = "3px solid " + (colors[r.element] || "var(--line)");
    card.innerHTML = `<div class="entry-row"><input style="flex:2; font-weight:600;" value="${escHtml(r.name)}" onchange="editList('rituals',${i},'name',this.value)"><select onchange="editList('rituals',${i},'element',this.value)">${["Sangue","Morte","Energia","Conhecimento","Medo"].map(el => `<option value="${el}" ${r.element===el?'selected':''}>${el}</option>`).join("")}</select><input class="mono" style="width:56px;" value="${escHtml(r.circle)}" onchange="editList('rituals',${i},'circle',this.value)"><input class="mono" style="width:70px;" value="${escHtml(r.cost)}" onchange="editList('rituals',${i},'cost',this.value)"><input class="mono" style="width:85px;" value="${escHtml(r.damage || "")}" onchange="editList('rituals',${i},'damage',this.value)"><button type="button" class="btn btn-sm" onclick="rollSkill('Ocultismo', 0, 'Ocultismo — ${escHtml(r.name)}')">Teste</button>${r.damage ? `<button type="button" class="btn btn-sm btn-crimson" onclick="rollDamage('${escHtml(r.damage)}', '${escHtml(r.name)}')">Dano</button>` : ""}<button type="button" class="btn-ghost-danger mono" onclick="removeList('rituals',${i})">✕</button></div><textarea rows="2" onchange="editList('rituals',${i},'desc',this.value)">${escHtml(r.desc || "")}</textarea>`;
    rc.appendChild(card);
  });

  const pc = document.getElementById("powersContainer"); pc.innerHTML = "";
  (ag.powers || []).forEach((p, i) => {
    const cost = Number(p.peCost) || 0;
    const card = document.createElement("div"); card.className = "entry-card";
    card.innerHTML = `<div class="entry-row"><input style="flex:2; font-weight:600;" value="${escHtml(p.name)}" onchange="editList('powers',${i},'name',this.value)"><input style="flex:1;" value="${escHtml(p.source || "")}" onchange="editList('powers',${i},'source',this.value)"><input type="number" class="mono" style="width:68px;" min="0" value="${cost}" onchange="editList('powers',${i},'peCost',Number(this.value))">${cost > 0 ? `<button type="button" class="btn btn-sm btn-crimson" onclick="usePowerPE(${i})">-${cost} PE</button>` : ""}<button type="button" class="btn-ghost-danger mono" onclick="removeList('powers',${i})">✕</button></div><textarea rows="2" onchange="editList('powers',${i},'desc',this.value)">${escHtml(p.desc || "")}</textarea>`;
    pc.appendChild(card);
  });

  const ic = document.getElementById("inventoryContainer"); ic.innerHTML = "";
  let usedSpaces = 0;
  (ag.inventory || []).forEach((it, i) => {
    usedSpaces += Number(it.spaces) || 0;
    const card = document.createElement("div"); card.className = "entry-card";
    card.innerHTML = `<div class="entry-row"><input style="flex:2; font-weight:600;" value="${escHtml(it.name)}" onchange="editList('inventory',${i},'name',this.value)"><input class="mono" style="width:65px;" value="${escHtml(it.cat)}" onchange="editList('inventory',${i},'cat',this.value)"><input type="number" class="mono" style="width:72px;" step="0.5" value="${escHtml(it.spaces)}" onchange="editList('inventory',${i},'spaces',Number(this.value))"><input style="flex:2;" value="${escHtml(it.desc || "")}" onchange="editList('inventory',${i},'desc',this.value)"><button type="button" class="btn-ghost-danger mono" onclick="removeList('inventory',${i})">✕</button></div>`;
    ic.appendChild(card);
  });

  document.getElementById("loadSummary").textContent = `${usedSpaces} / ${Math.max(2, (Number(ag.attrs?.FOR) || 0) * 5)}`;
  syncSelectors(ag);
}

function renderGM() {
  if (!isGM()) return;
  const gc = document.getElementById("gmContainer"); gc.innerHTML = "";
  combatants.forEach((c, i) => {
    const card = document.createElement("div"); card.className = "entry-card";
    card.innerHTML = `<div class="entry-row"><input type="number" class="mono" style="width:64px; text-align:center; font-weight:700;" value="${escHtml(c.init)}" onchange="editCombatant(${i},'init',Number(this.value))"><input style="flex:2; font-weight:600;" value="${escHtml(c.name)}" onchange="editCombatant(${i},'name',this.value)"><span class="panel-hint mono">PV</span><input type="number" class="mono" style="width:66px;" value="${escHtml(c.pvCur)}" onchange="editCombatant(${i},'pvCur',Number(this.value))"><span class="panel-hint mono">/</span><input type="number" class="mono" style="width:66px;" value="${escHtml(c.pvMax)}" onchange="editCombatant(${i},'pvMax',Number(this.value))"><span class="panel-hint mono">DEF</span><input type="number" class="mono" style="width:58px;" value="${escHtml(c.def)}" onchange="editCombatant(${i},'def',Number(this.value))"><input style="flex:2;" value="${escHtml(c.notes || "")}" onchange="editCombatant(${i},'notes',this.value)"><button type="button" class="btn-ghost-danger mono" onclick="removeCombatant(${i})">✕</button></div>`;
    gc.appendChild(card);
  });
}

window.switchTab = (tabId, btn) => {
  if (tabId === "gm" && !isGM()) return;
  document.querySelectorAll(".tab-trigger").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
  if (btn) btn.classList.add("active");
  document.getElementById("tab_" + tabId)?.classList.add("active");
};

window.exportBackup = () => {
  if (!isGM()) return;
  const blob = new Blob([JSON.stringify({ roomId, agents, combatants }, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `ordem_mesa_${roomId}_v0.8_backup.json`; a.click();
};

window.importBackup = (ev) => {
  if (!isGM()) return;
  const file = ev.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (Array.isArray(data.agents)) for (const ag of data.agents) { if (ag?.id) await saveAgentToCloud(ag); }
      if (Array.isArray(data.combatants)) { combatants = data.combatants; await saveCombatantsToCloud(); }
      showToast("Backup restaurado com sucesso.");
    } catch (_) { showToast("Arquivo de backup inválido."); }
  };
  reader.readAsText(file);
};

async function autoResume() {
  const savedId = localStorage.getItem("ordem_room_id");
  const savedHash = localStorage.getItem("ordem_room_pass_hash");
  const savedRole = localStorage.getItem("ordem_user_role");
  if (!savedId || !savedHash || !db) return;
  try {
    const metaSnap = await getDoc(doc(db, "mesas", savedId, "meta", "acesso"));
    if (metaSnap.exists() && metaSnap.data()?.passHash === savedHash) {
      roomId = savedId;
      if (savedRole === "gm" || savedRole === "player") { userRole = savedRole; openWorkspace(); }
      else showRoleScreen(savedId, savedHash);
    }
  } catch (_) {}
}

autoResume();
