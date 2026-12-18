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
import { SKILL_DEFS, ORIGINS, RITUALS_BY_CIRCLE, WEAPON_CATALOG } from "./data.js";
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
let selectedCircle = "1º";
let ritualCatalogOpen = false;

function isGM() {
  return userRole === "gm";
}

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

function sanitizeId(raw) {
  return (raw || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-");
}

async function hashPassword(pass) {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(pass);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  return "plain_" + btoa(unescape(encodeURIComponent(pass)));
}

function activeAgent() {
  return agents.find(a => a.id === activeId) || agents[0];
}

function populateOriginSelect() {
  const sel = document.getElementById("f_origin");
  if (!sel) return;
  sel.innerHTML = ORIGINS.map(o => `<option value="${o.name}">${o.name || "Sem Origem"}</option>`).join("");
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
          onchange="toggleOriginSkillChoice('${skillName}', this.checked)">
        <span>${skillName}</span>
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

window.toggleRitualCatalog = () => {
  ritualCatalogOpen = !ritualCatalogOpen;
  syncRitualCatalogVisibility();
  if (ritualCatalogOpen) renderRitualCatalog();
};

window.closeRitualCatalog = () => {
  ritualCatalogOpen = false;
  syncRitualCatalogVisibility();
};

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
        <strong>${r.name}</strong>
        <small class="mono" style="margin-top:2px;">${selectedCircle} Círculo • ${r.element} • ${r.cost}${r.damage ? " • " + r.damage : ""}</small>
        <small style="margin-top:4px;">${r.desc}</small>
      </div>
      <button type="button" class="btn btn-sm btn-crimson" onclick="addCatalogRitual('${selectedCircle}', ${idx})">+ Adicionar</button>
    </div>
  `).join("");
}

window.addCatalogRitual = async (circle, idx) => {
  const ag = activeAgent();
  if (!ag) return;
  const item = (RITUALS_BY_CIRCLE[circle] || [])[idx];
  if (!item) return;
  ag.rituals = ag.rituals || [];
  ag.rituals.push({
    name: item.name,
    element: item.element,
    circle,
    cost: item.cost,
    exec: "Padrão",
    range: "Curto",
    damage: item.damage || "",
    desc: item.desc || ""
  });
  ritualCatalogOpen = false;
  syncRitualCatalogVisibility();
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
  const skText = orig.skills && orig.skills.length ? `Perícias (+5): <strong>${orig.skills.join(", ")}</strong>` : `Perícias livres`;
  box.innerHTML = `
    <span><strong>${orig.name}</strong> • ${skText} • Poder: <strong>${orig.power}</strong></span>
    <span class="panel-hint">${orig.desc}</span>
  `;
}

async function saveAgentToCloud(ag) {
  if (!ag || !db || !roomId) return;
  try {
    await setDoc(doc(db, "mesas", roomId, "agentes", ag.id), ag);
    setStatus("online", "Sincronizado");
  } catch (e) {
    setStatus("error", "Erro ao salvar");
  }
}

async function saveCombatantsToCloud() {
  if (!db || !roomId || !isGM()) return;
  try {
    await setDoc(doc(db, "mesas", roomId, "estado", "combate"), { list: combatants });
    setStatus("online", "Sincronizado");
  } catch (e) {
    setStatus("error", "Erro no combate");
  }
}

function clearSubs() {
  unsubs.forEach(fn => { try { if (typeof fn === "function") fn(); } catch (_) {} });
  unsubs = [];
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

window.selectRole = (role) => {
  userRole = role;
  localStorage.setItem("ordem_user_role", role);
  document.getElementById("roleScreen").style.display = "none";
  openWorkspace();
};

window.backToRoleSelect = () => {
  clearSubs();
  userRole = null;
  localStorage.removeItem("ordem_user_role");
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
  if (!gm && activeTab && activeTab.id === "tab_gm") {
    const skillsBtn = document.querySelector(".tab-trigger");
    switchTab("skills", skillsBtn);
  }
}

function openWorkspace() {
  populateOriginSelect();
  renderRitualCatalog();
  initWeaponCatalogSelect();
  applyRolePermissions();
  document.getElementById("activeRoomLabel").textContent = roomId;
  document.getElementById("workspace").classList.add("active");
  startListeners();
}

window.submitGate = async (ev) => {
  if (ev && ev.preventDefault) ev.preventDefault();
  if (!db) return showAlert("Falha ao inicializar o Firestore.");

  const cleanId = sanitizeId(document.getElementById("gateRoomId").value);
  const pass = document.getElementById("gateRoomPass").value;
  const passConfirm = document.getElementById("gateRoomPassConfirm").value;

  if (!cleanId || cleanId.length < 2) return showAlert("Use um ID de mesa com pelo menos 2 caracteres.");
  if (!pass || pass.length < 3) return showAlert("A senha precisa ter pelo menos 3 caracteres.");

  const btn = document.getElementById("gateSubmitBtn");
  btn.disabled = true;
  clearAlert();

  try {
    const metaRef = doc(db, "mesas", cleanId, "meta", "acesso");
    const metaSnap = await getDoc(metaRef);
    const pHash = await hashPassword(pass);

    if (gateMode === "create") {
      if (pass !== passConfirm) {
        showAlert("As senhas não coincidem.");
        return;
      }
      if (metaSnap.exists()) {
        showAlert("Já existe uma mesa com esse ID. Troque para 'Entrar em Mesa' ou escolha outro ID.");
        return;
      }
      await setDoc(metaRef, { passHash: pHash, createdAt: Date.now() });
      showRoleScreen(cleanId, pHash);
    } else {
      if (!metaSnap.exists()) {
        showAlert("Mesa não encontrada. Confira o ID ou clique em 'Criar Mesa'.");
        return;
      }
      const storedHash = metaSnap.data()?.passHash;
      if (storedHash && storedHash !== pHash) {
        showAlert("Senha incorreta para esta mesa.");
        return;
      }
      showRoleScreen(cleanId, pHash);
    }
  } catch (err) {
    showAlert("Erro ao acessar o Firestore: " + (err?.code || err?.message || "verifique as regras de segurança da mesa."));
  } finally {
    btn.disabled = false;
  }
};

window.leaveRoom = () => {
  clearSubs();
  localStorage.removeItem("ordem_room_id");
  localStorage.removeItem("ordem_room_pass_hash");
  localStorage.removeItem("ordem_user_role");
  roomId = null;
  userRole = null;
  agents = [];
  combatants = [];
  document.getElementById("workspace").classList.remove("active");
  document.getElementById("roleScreen").style.display = "none";
  document.getElementById("gateScreen").style.display = "flex";
  document.getElementById("gateRoomPass").value = "";
  document.getElementById("gateRoomPassConfirm").value = "";
  setGateMode("enter");
};

function startListeners() {
  clearSubs();
  setStatus("connecting", "Conectando");

  try {
    const unsubAgents = onSnapshot(collection(db, "mesas", roomId, "agentes"), async (snap) => {
      setStatus("online", "Online");
      const list = [];
      snap.forEach(d => list.push(d.data()));
      list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

      if (list.length === 0) {
        const first = createDefaultAgent("Agente 01");
        agents = [first];
        activeId = first.id;
        localStorage.setItem("ordem_active_agent", activeId);
        renderAll();
        await saveAgentToCloud(first);
        return;
      }

      agents = list;
      if (!activeId || !agents.find(a => a.id === activeId)) {
        activeId = agents[0].id;
        localStorage.setItem("ordem_active_agent", activeId);
      }
      renderAll();
    }, (err) => {
      setStatus("error", "Erro");
      console.error(err);
    });

    unsubs.push(unsubAgents);

    if (isGM()) {
      const unsubCombat = onSnapshot(doc(db, "mesas", roomId, "estado", "combate"), (snap) => {
        combatants = snap.exists() ? (snap.data()?.list || []) : [];
        renderGM();
      }, (err) => console.error(err));
      unsubs.push(unsubCombat);
    }

    const qRolls = query(collection(db, "mesas", roomId, "rolagens"), orderBy("ts", "desc"), limit(50));
    const unsubRolls = onSnapshot(qRolls, (snap) => {
      const log = document.getElementById("diceLog");
      if (!log) return;
      log.innerHTML = "";
      const gm = isGM();
      const myAgentId = activeId;

      snap.forEach(d => {
        const r = d.data() || {};
        if (!gm) {
          const isMine = r.role === "player" && (r.agentId === myAgentId || (!r.agentId && activeAgent() && r.author === activeAgent().name));
          if (!isMine) return;
        }

        const card = document.createElement("div");
        card.className = "log-card" + (r.crit ? " crit" : "") + (r.fumble ? " fumble" : "");
        card.innerHTML = `
          <div class="log-meta"><span>${r.author || "Agente"}</span><span class="mono">${r.time || ""}</span></div>
          <div class="log-action">${r.label || "Rolagem"}</div>
          <div class="log-value mono">${r.total ?? 0}</div>
          <div class="log-formula mono">${r.detail || ""}</div>
        `;
        log.appendChild(card);
      });
    }, (err) => console.error(err));

    unsubs.push(unsubRolls);
  } catch (e) {
    setStatus("error", "Erro de conexão");
  }
}

function initWeaponCatalogSelect() {
  const sel = document.getElementById("weaponCatalogSelect");
  if (!sel) return;
  sel.innerHTML = WEAPON_CATALOG.map((w, i) =>
    `<option value="${i}">${w.name} (${w.formula} • ${w.critRange}/x${w.critMult})</option>`
  ).join("");
  syncWeaponPreview();
}

window.syncWeaponPreview = () => {
  const idx = Number(document.getElementById("weaponCatalogSelect").value || 0);
  const w = WEAPON_CATALOG[idx] || WEAPON_CATALOG[0];
  document.getElementById("weaponCatalogInfo").textContent = `${w.formula} • Margem ${w.critRange} • x${w.critMult}`;
};

window.addWeaponFromCatalog = async () => {
  const ag = activeAgent();
  if (!ag) return;
  const idx = Number(document.getElementById("weaponCatalogSelect").value || 0);
  const w = WEAPON_CATALOG[idx];
  if (!w) return;
  ag.damages = ag.damages || [];
  ag.damages.push({ name: w.name, formula: w.formula, critRange: w.critRange, critMult: w.critMult, type: w.type });
  renderAll();
  await saveAgentToCloud(ag);
};

window.addAllWeaponsToAgent = async () => {
  const ag = activeAgent();
  if (!ag) return;
  ag.damages = WEAPON_CATALOG.map(w => ({ name: w.name, formula: w.formula, critRange: w.critRange, critMult: w.critMult, type: w.type }));
  renderAll();
  await saveAgentToCloud(ag);
};

function detectWeaponSkill(weapon) {
  const txt = `${weapon?.name || ""} ${weapon?.type || ""}`.toLowerCase();
  const isRanged = /pistola|revólver|revolver|fuzil|rifle|espingarda|submetralhadora|metralhadora|arco|besta|balestra|shuriken|dardo|arma de fogo|balístico|balistico/.test(txt);
  return isRanged ? "Pontaria" : "Luta";
}

function getWeaponAutoDamageFormula(ag, weapon) {
  const base = (weapon?.formula || "").trim();
  if (!base) return "";
  const skill = detectWeaponSkill(weapon);
  const hasMod = /[+-]\s*\d+$/.test(base);
  if (skill === "Luta" && !hasMod) {
    const forMod = Number(ag?.attrs?.FOR) || 0;
    if (forMod !== 0) return `${base}${forMod >= 0 ? "+" : ""}${forMod}`;
  }
  return base;
}

window.rollDamage = async (formula, label, opts = {}) => {
  const rolled = rollDamageFormula(formula, label, opts);
  if (!rolled) return alert("Use formato como 2d6+3 ou 1d8");
  await publishRoll(rolled.label, rolled.total, rolled.detail, rolled.crit, rolled.fumble);
};

window.rollWeaponHit = async (idx) => {
  const ag = activeAgent();
  const item = ag && ag.damages && ag.damages[idx];
  if (!item) return;
  const skill = detectWeaponSkill(item);
  await rollSkill(skill, 0, `Acerto (${skill}) — ${item.name}`);
};

window.rollWeaponDamageCard = async (idx, isCrit = false) => {
  const ag = activeAgent();
  const item = ag && ag.damages && ag.damages[idx];
  if (!item) return;
  const formula = getWeaponAutoDamageFormula(ag, item);
  if (!formula) return alert("Cadastre uma fórmula de dano.");
  const cMult = Number(item.critMult) || 2;
  const cRange = Number(item.critRange) || 20;
  await rollDamage(formula, item.name, { isCrit, critMult: cMult, critRange: cRange, threatBonus: 0 });
};

window.createAgent = async () => {
  if (!isGM()) return alert("Apenas o Mestre pode criar novas fichas na mesa.");
  const ag = createDefaultAgent("Agente " + (agents.length + 1));
  agents.push(ag);
  activeId = ag.id;
  localStorage.setItem("ordem_active_agent", activeId);
  renderAll();
  await saveAgentToCloud(ag);
};

window.deleteAgent = async (id, e) => {
  e.stopPropagation();
  if (!isGM()) return alert("Apenas o Mestre pode excluir fichas.");
  if (agents.length <= 1) return alert("Mantenha pelo menos uma ficha na mesa.");
  if (!confirm("Remover esta ficha?")) return;
  if (db && roomId) await deleteDoc(doc(db, "mesas", roomId, "agentes", id));
};

window.selectAgent = (id) => {
  activeId = id;
  localStorage.setItem("ordem_active_agent", id);
  renderAll();
  if (!isGM()) startListeners();
};

window.updateField = async (key, val) => {
  const ag = activeAgent();
  if (!ag) return;
  ag[key] = val;
  if (key === "class") recalculateOrigin(ag);
  renderAll();
  await saveAgentToCloud(ag);
};

window.updateAttr = async (attr, val) => {
  const ag = activeAgent();
  if (!ag) return;
  ag.attrs[attr] = Math.max(0, Number(val) || 0);
  if (attr === "VIG" || attr === "PRE") recalculateOrigin(ag);
  renderAll();
  await saveAgentToCloud(ag);
};

window.updateVital = async (key, val) => {
  const ag = activeAgent();
  if (!ag) return;
  ag[key] = Number(val) || 0;
  if (key === "pvMax" || key === "peMax" || key === "sanMax") ag.manualVitals = true;
  renderAll();
  await saveAgentToCloud(ag);
};

window.modVital = async (type, delta) => { const ag = activeAgent(); if (!ag) return; ag[type + "Cur"] = Math.max(0, (Number(ag[type + "Cur"]) || 0) + delta); renderAll(); await saveAgentToCloud(ag); };
window.updateSkill = async (name, field, val) => { const ag = activeAgent(); if (!ag) return; ag.skills[name][field] = val; renderAll(); await saveAgentToCloud(ag); };
window.editList = async (listName, idx, field, val) => { const ag = activeAgent(); if (!ag) return; ag[listName][idx][field] = val; renderAll(); await saveAgentToCloud(ag); };
window.removeList = async (listName, idx) => { const ag = activeAgent(); if (!ag) return; ag[listName].splice(idx, 1); renderAll(); await saveAgentToCloud(ag); };

window.addDamageEntry = async () => {
  const ag = activeAgent(); if (!ag) return;
  ag.damages = ag.damages || [];
  ag.damages.push({ name: "Novo Dano", formula: "1d8", critRange: 20, critMult: 2, type: "Impacto" });
  renderAll(); await saveAgentToCloud(ag);
};

window.addRitual = async () => {
  const ag = activeAgent(); if (!ag) return;
  ag.rituals.push({ name: "Novo Ritual", element: "Sangue", circle: selectedCircle, cost: "1 PE", exec: "Padrão", range: "Curto", damage: "2d6", desc: "" });
  renderAll(); await saveAgentToCloud(ag);
};

window.addPower = async () => { const ag = activeAgent(); if (!ag) return; ag.powers.push({ name: "Nova Habilidade", source: "Classe", desc: "" }); renderAll(); await saveAgentToCloud(ag); };
window.addItem = async () => { const ag = activeAgent(); if (!ag) return; ag.inventory.push({ name: "Novo Item", cat: "I", spaces: 1, desc: "" }); renderAll(); await saveAgentToCloud(ag); };

window.addCombatant = async () => { if (!isGM()) return; combatants.push({ name: "Ameaça", init: 10, pvCur: 40, pvMax: 40, def: 15, notes: "" }); renderGM(); await saveCombatantsToCloud(); };
window.editCombatant = async (idx, field, val) => { if (!isGM()) return; combatants[idx][field] = val; await saveCombatantsToCloud(); };
window.removeCombatant = async (idx) => { if (!isGM()) return; combatants.splice(idx, 1); renderGM(); await saveCombatantsToCloud(); };
window.sortInitiative = async () => { if (!isGM()) return; combatants.sort((a, b) => (Number(b.init) || 0) - (Number(a.init) || 0)); renderGM(); await saveCombatantsToCloud(); };

async function publishRoll(label, total, detail, crit = false, fumble = false) {
  const ag = activeAgent();
  const entry = {
    author: isGM() ? `Mestre (${ag ? ag.name : "Mesa"})` : (ag ? ag.name : "Jogador"),
    agentId: ag ? ag.id : null,
    role: userRole || "player",
    label, total, detail, crit, fumble,
    time: new Date().toTimeString().slice(0, 5),
    ts: Date.now()
  };
  if (db && roomId) {
    try {
      await addDoc(collection(db, "mesas", roomId, "rolagens"), entry);
      setStatus("online", "Sincronizado");
    } catch (e) {
      setStatus("error", "Erro na rolagem");
    }
  }
}

window.rollAttribute = async (attr) => {
  const ag = activeAgent() || { attrs: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 }, name: "Agente" };
  const rolled = rollAttributePool(attr, ag.attrs[attr]);
  await publishRoll(rolled.label, rolled.total, rolled.detail, rolled.crit, rolled.fumble);
};

window.rollSkill = async (skillName, extraBonus = 0, customLabel = null) => {
  const ag = activeAgent() || { attrs: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 }, skills: {}, name: "Agente" };
  const rolled = rollSkillPool(ag, skillName, extraBonus, customLabel);
  await publishRoll(rolled.label, rolled.total, rolled.detail, rolled.crit, rolled.fumble);
};

window.rollSelectedSkill = async () => {
  const skillName = document.getElementById("selectedSkillRoll").value;
  const extra = Number(document.getElementById("extraSkillBonus").value) || 0;
  if (!skillName) return;
  await rollSkill(skillName, extra, extra ? `${skillName} (${extra >= 0 ? "+" + extra : extra})` : null);
};

window.rollSelectedRitualSkill = async () => {
  const ag = activeAgent();
  const idx = Number(document.getElementById("selectedRitualRoll").value);
  const rit = ag && ag.rituals && ag.rituals[idx];
  await rollSkill("Ocultismo", 0, rit ? `Acerto (Ocultismo) — ${rit.name}` : "Acerto (Ocultismo)");
};

window.rollSelectedRitualDamage = async () => {
  const ag = activeAgent();
  const idx = Number(document.getElementById("selectedRitualRoll").value);
  const rit = ag && ag.rituals && ag.rituals[idx];
  const formula = document.getElementById("ritualDamageFormula").value.trim() || (rit && rit.damage) || "";
  if (!formula) return alert("Informe uma fórmula de dano (ex: 3d6).");
  await rollDamage(formula, rit ? `Ritual: ${rit.name}` : `Dano Ritual (${formula})`);
};

window.rollCustom = async (qtd, faces) => {
  const rolls = Array.from({ length: qtd }, () => Math.floor(Math.random() * faces) + 1);
  const sum = rolls.reduce((a, b) => a + b, 0);
  await publishRoll(`${qtd}d${faces}`, sum, `[${rolls.join(", ")}]`, faces === 20 && sum === 20, faces === 20 && sum === 1);
};

window.promptFormula = () => { const f = prompt("Fórmula (ex: 3d6+4):", "2d6+2"); if (f) rollDamage(f, `Fórmula (${f})`); };
window.clearLog = async () => { if (!isGM()) return; if (!confirm("Limpar rolagens da mesa?")) return; if (!db || !roomId) return; const snap = await getDocs(collection(db, "mesas", roomId, "rolagens")); snap.forEach(d => deleteDoc(d.ref)); };

function syncSelectors(ag) {
  const skillSel = document.getElementById("selectedSkillRoll");
  if (skillSel) {
    const prevSkill = skillSel.value;
    skillSel.innerHTML = SKILL_DEFS.map(s => `<option value="${s.name}">${s.name} (${s.attr})</option>`).join("");
    if (prevSkill && SKILL_DEFS.some(s => s.name === prevSkill)) skillSel.value = prevSkill;
  }

  const ritSel = document.getElementById("selectedRitualRoll");
  if (ritSel) {
    const prevRit = ritSel.value;
    const rituals = (ag && ag.rituals) || [];
    ritSel.innerHTML = rituals.length
      ? rituals.map((r, i) => `<option value="${i}">${r.name} (${r.element})</option>`).join("")
      : `<option value="">Sem ritual cadastrado</option>`;
    if (prevRit !== "" && rituals[Number(prevRit)]) ritSel.value = prevRit;
  }
}

function renderAll() {
  const ag = activeAgent();
  if (!ag) return;
  const gm = isGM();

  const list = document.getElementById("agentList");
  list.innerHTML = "";
  agents.forEach(a => {
    const div = document.createElement("div");
    div.className = "agent-card" + (a.id === ag.id ? " active" : "");
    div.onclick = () => selectAgent(a.id);
    const delBtn = gm
      ? `<button type="button" class="btn-ghost-danger mono" onclick="deleteAgent('${a.id}', event)">✕</button>`
      : "";
    div.innerHTML = `
      <div>
        <strong>${a.name || "Sem Nome"}</strong>
        <small>${a.class} • NEX ${a.nex}%</small>
      </div>
      ${delBtn}
    `;
    list.appendChild(div);
  });

  renderOriginSummary(ag);
  renderOriginSkillPicker(ag);

  ["name", "player", "origin", "class", "trail", "nex", "rank", "peTurn", "def", "block", "dodge", "move", "notes"].forEach(k => {
    const el = document.getElementById("f_" + k);
    if (el && document.activeElement !== el) el.value = ag[k] ?? "";
  });

  ["AGI", "FOR", "INT", "PRE", "VIG"].forEach(a => {
    const el = document.getElementById("attr_" + a);
    if (el && document.activeElement !== el) el.value = ag.attrs[a] ?? 1;
  });

  ["pv", "pe", "san"].forEach(t => {
    const cur = ag[t + "Cur"] ?? 0;
    const max = Math.max(1, ag[t + "Max"] ?? 1);
    const elCur = document.getElementById("v_" + t + "Cur");
    const elMax = document.getElementById("v_" + t + "Max");
    if (document.activeElement !== elCur) elCur.value = cur;
    if (document.activeElement !== elMax) elMax.value = ag[t + "Max"] ?? 1;
    document.getElementById("bar_" + t).style.width = Math.min(100, Math.max(0, (cur / max) * 100)) + "%";
    document.getElementById("badge_" + t).style.display = cur <= Math.floor(max / 2) ? "inline-block" : "none";
  });

  const sc = document.getElementById("skillsContainer");
  sc.innerHTML = "";
  SKILL_DEFS.forEach(def => {
    const sk = (ag.skills && ag.skills[def.name]) || { attr: def.attr, train: 0, bonus: 0 };
    const total = Number(sk.train) + Number(sk.bonus);
    const row = document.createElement("div");
    row.className = "skill-item";
    row.innerHTML = `
      <span class="skill-trigger" onclick="rollSkill('${def.name}')">${def.name}</span>
      <select aria-label="Atributo de ${def.name}" onchange="updateSkill('${def.name}', 'attr', this.value)">${["AGI","FOR","INT","PRE","VIG"].map(a => `<option value="${a}" ${sk.attr===a?"selected":""}>${a}</option>`).join("")}</select>
      <select aria-label="Treinamento de ${def.name}" onchange="updateSkill('${def.name}', 'train', Number(this.value))">
        <option value="0" ${sk.train===0?"selected":""}>Destreinado</option>
        <option value="5" ${sk.train===5?"selected":""}>Treinado +5</option>
        <option value="10" ${sk.train===10?"selected":""}>Veterano +10</option>
        <option value="15" ${sk.train===15?"selected":""}>Expert +15</option>
      </select>
      <input type="number" class="mono" aria-label="Bônus de ${def.name}" value="${sk.bonus}" onchange="updateSkill('${def.name}', 'bonus', Number(this.value))">
      <span class="skill-mod mono">${total >= 0 ? "+" + total : total}</span>
    `;
    sc.appendChild(row);
  });

  const dc = document.getElementById("damageContainer");
  dc.innerHTML = "";
  (ag.damages || []).forEach((d, i) => {
    const cRange = effectiveCritThreshold(d.critRange || 20, 0);
    const cMult = d.critMult || 2;
    const skill = detectWeaponSkill(d);
    const autoFormula = getWeaponAutoDamageFormula(ag, d);
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <div class="entry-row">
        <input style="flex:2; min-width:140px; font-weight:600;" aria-label="Nome da arma ou dano" value="${d.name}" placeholder="Nome" onchange="editList('damages',${i},'name',this.value)">
        <input class="mono" style="width:95px;" aria-label="Fórmula de dano" value="${d.formula}" placeholder="2d8+2" onchange="editList('damages',${i},'formula',this.value)">
        <input type="number" class="mono" style="width:62px;" min="1" max="20" aria-label="Margem de ameaça" title="Margem base" value="${d.critRange || 20}" onchange="editList('damages',${i},'critRange',Number(this.value))">
        <select class="mono" style="width:62px;" aria-label="Multiplicador crítico" title="Multiplicador crítico" onchange="editList('damages',${i},'critMult',Number(this.value))">
          <option value="2" ${cMult===2?"selected":""}>x2</option>
          <option value="3" ${cMult===3?"selected":""}>x3</option>
          <option value="4" ${cMult===4?"selected":""}>x4</option>
        </select>
        <button type="button" class="btn btn-sm" title="Rolar ${skill} (auto)" onclick="rollWeaponHit(${i})">Acerto</button>
        <span class="crit-pill mono">Margem ${cRange}</span>
        <button type="button" class="btn btn-sm btn-crimson" title="Dano: ${autoFormula}" onclick="rollWeaponDamageCard(${i}, false)">Dano</button>
        <button type="button" class="btn btn-sm" onclick="rollWeaponDamageCard(${i}, true)">Crítico</button>
        <button type="button" class="btn-ghost-danger mono" onclick="removeList('damages',${i})">✕</button>
      </div>
    `;
    dc.appendChild(card);
  });

  const rc = document.getElementById("ritualsContainer");
  rc.innerHTML = "";
  const colors = { Sangue: "var(--sangue)", Morte: "var(--morte)", Energia: "var(--energia)", Conhecimento: "var(--conhecimento)", Medo: "var(--medo)" };
  (ag.rituals || []).forEach((r, i) => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.style.borderLeft = "3px solid " + (colors[r.element] || "var(--line)");
    card.innerHTML = `
      <div class="entry-row">
        <input style="flex:2; font-weight:600;" aria-label="Nome do ritual" value="${r.name}" onchange="editList('rituals',${i},'name',this.value)">
        <select aria-label="Elemento do ritual" onchange="editList('rituals',${i},'element',this.value)">${["Sangue","Morte","Energia","Conhecimento","Medo"].map(el => `<option value="${el}" ${r.element===el?'selected':''}>${el}</option>`).join("")}</select>
        <input class="mono" style="width:56px;" aria-label="Círculo do ritual" value="${r.circle}" onchange="editList('rituals',${i},'circle',this.value)">
        <input class="mono" style="width:70px;" aria-label="Custo em PE" value="${r.cost}" onchange="editList('rituals',${i},'cost',this.value)">
        <input class="mono" style="width:85px;" aria-label="Dano do ritual" value="${r.damage || ""}" placeholder="3d6" onchange="editList('rituals',${i},'damage',this.value)">
        <button type="button" class="btn btn-sm" onclick="rollSkill('Ocultismo', 0, 'Ocultismo — ${r.name}')">Teste</button>
        ${r.damage ? `<button type="button" class="btn btn-sm btn-crimson" onclick="rollDamage('${r.damage}', '${r.name}')">Dano</button>` : ""}
        <button type="button" class="btn-ghost-danger mono" onclick="removeList('rituals',${i})">✕</button>
      </div>
      <textarea rows="2" aria-label="Descrição do ritual" onchange="editList('rituals',${i},'desc',this.value)">${r.desc || ""}</textarea>
    `;
    rc.appendChild(card);
  });

  const pc = document.getElementById("powersContainer");
  pc.innerHTML = "";
  (ag.powers || []).forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <div class="entry-row">
        <input style="flex:2; font-weight:600;" aria-label="Nome da habilidade" value="${p.name}" onchange="editList('powers',${i},'name',this.value)">
        <input style="flex:1;" aria-label="Origem ou fonte da habilidade" value="${p.source}" onchange="editList('powers',${i},'source',this.value)">
        <button type="button" class="btn-ghost-danger mono" onclick="removeList('powers',${i})">✕</button>
      </div>
      <textarea rows="2" aria-label="Descrição da habilidade" onchange="editList('powers',${i},'desc',this.value)">${p.desc || ""}</textarea>
    `;
    pc.appendChild(card);
  });

  const ic = document.getElementById("inventoryContainer");
  ic.innerHTML = "";
  let usedSpaces = 0;
  (ag.inventory || []).forEach((it, i) => {
    usedSpaces += Number(it.spaces) || 0;
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <div class="entry-row">
        <input style="flex:2; font-weight:600;" aria-label="Nome do item" value="${it.name}" onchange="editList('inventory',${i},'name',this.value)">
        <input class="mono" style="width:65px;" aria-label="Categoria do item" value="${it.cat}" onchange="editList('inventory',${i},'cat',this.value)">
        <input type="number" class="mono" style="width:72px;" step="0.5" aria-label="Espaços do item" value="${it.spaces}" onchange="editList('inventory',${i},'spaces',Number(this.value))">
        <input style="flex:2;" aria-label="Detalhes do item" value="${it.desc || ""}" placeholder="Detalhes" onchange="editList('inventory',${i},'desc',this.value)">
        <button type="button" class="btn-ghost-danger mono" onclick="removeList('inventory',${i})">✕</button>
      </div>
    `;
    ic.appendChild(card);
  });

  document.getElementById("loadSummary").textContent = `${usedSpaces} / ${Math.max(2, (Number(ag.attrs.FOR) || 0) * 5)}`;
  syncSelectors(ag);
}

function renderGM() {
  if (!isGM()) return;
  const gc = document.getElementById("gmContainer");
  gc.innerHTML = "";
  combatants.forEach((c, i) => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <div class="entry-row">
        <input type="number" class="mono" style="width:64px; text-align:center; font-weight:700;" aria-label="Iniciativa" value="${c.init}" onchange="editCombatant(${i},'init',Number(this.value))">
        <input style="flex:2; font-weight:600;" aria-label="Nome da ameaça" value="${c.name}" onchange="editCombatant(${i},'name',this.value)">
        <span class="panel-hint mono">PV</span>
        <input type="number" class="mono" style="width:66px;" aria-label="PV atual da ameaça" value="${c.pvCur}" onchange="editCombatant(${i},'pvCur',Number(this.value))">
        <span class="panel-hint mono">/</span>
        <input type="number" class="mono" style="width:66px;" aria-label="PV máximo da ameaça" value="${c.pvMax}" onchange="editCombatant(${i},'pvMax',Number(this.value))">
        <span class="panel-hint mono">DEF</span>
        <input type="number" class="mono" style="width:58px;" aria-label="Defesa da ameaça" value="${c.def}" onchange="editCombatant(${i},'def',Number(this.value))">
        <input style="flex:2;" aria-label="Observações da ameaça" value="${c.notes || ""}" placeholder="Observações" onchange="editCombatant(${i},'notes',this.value)">
        <button type="button" class="btn-ghost-danger mono" onclick="removeCombatant(${i})">✕</button>
      </div>
    `;
    gc.appendChild(card);
  });
}

window.switchTab = (tabId, btn) => {
  if (tabId === "gm" && !isGM()) return;
  document.querySelectorAll(".tab-trigger").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
  if (btn) btn.classList.add("active");
  const pane = document.getElementById("tab_" + tabId);
  if (pane) pane.classList.add("active");
};

window.exportBackup = () => {
  if (!isGM()) return;
  const blob = new Blob([JSON.stringify({ roomId, agents, combatants }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `ordem_mesa_${roomId}_v0.8_backup.json`;
  a.click();
};

window.importBackup = (ev) => {
  if (!isGM()) return;
  const file = ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (Array.isArray(data.agents)) {
        for (const ag of data.agents) await saveAgentToCloud(ag);
      }
      if (Array.isArray(data.combatants)) {
        combatants = data.combatants;
        await saveCombatantsToCloud();
      }
      alert("Backup restaurado com sucesso.");
    } catch (_) {
      alert("Arquivo de backup inválido.");
    }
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
      if (savedRole === "gm" || savedRole === "player") {
        userRole = savedRole;
        openWorkspace();
      } else {
        showRoleScreen(savedId, savedHash);
      }
    } else {
      localStorage.removeItem("ordem_room_id");
      localStorage.removeItem("ordem_room_pass_hash");
      localStorage.removeItem("ordem_user_role");
    }
  } catch (_) {}
}

autoResume();
