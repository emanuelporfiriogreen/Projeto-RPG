import { ORIGINS } from "./data.js";

const CLASS_PROGRESSION = {
  Combatente: { pvBase: 20, pvPerNex: 4, peBase: 2, pePerNex: 2, sanBase: 12, sanPerNex: 3 },
  Especialista: { pvBase: 16, pvPerNex: 3, peBase: 3, pePerNex: 3, sanBase: 16, sanPerNex: 4 },
  Ocultista: { pvBase: 12, pvPerNex: 2, peBase: 4, pePerNex: 4, sanBase: 20, sanPerNex: 5 },
  Mundano: { pvBase: 12, pvPerNex: 2, peBase: 2, pePerNex: 1, sanBase: 12, sanPerNex: 2 }
};

export function peTurnByNex(nex) {
  const n = Math.max(5, Number(nex) || 5);
  return Math.min(20, Math.max(1, Math.floor(n / 5)));
}

export function computeVitalsByNex(ag) {
  const cls = CLASS_PROGRESSION[ag.class] || CLASS_PROGRESSION.Combatente;
  const nex = Math.max(5, Number(ag.nex) || 5);
  const extraSteps = Math.max(0, Math.floor((nex - 5) / 5));

  const vig = Number(ag.attrs?.VIG) || 0;
  const pre = Number(ag.attrs?.PRE) || 0;

  return {
    pvMax: Math.max(1, cls.pvBase + vig + extraSteps * (cls.pvPerNex + vig)),
    peMax: Math.max(1, cls.peBase + pre + extraSteps * (cls.pePerNex + pre)),
    sanMax: Math.max(1, cls.sanBase + extraSteps * cls.sanPerNex),
    peTurn: peTurnByNex(nex)
  };
}

export function createDefaultAgent(name = "Agente 01") {
  const ag = {
    id: "ag_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    name,
    player: "",
    origin: "",
    originChosenSkills: [],
    class: "Combatente",
    trail: "",
    nex: 5,
    rank: "Recruta",
    attrs: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
    manualVitals: false,
    pvCur: 21, pvMax: 21,
    peCur: 3, peMax: 3,
    sanCur: 12, sanMax: 12,
    peTurn: 1,
    def: 11, block: 0, dodge: 11, move: "9m",
    skills: {},
    damages: [],
    rituals: [],
    powers: [],
    inventory: [],
    notes: ""
  };
  recalculateOrigin(ag, { forceVitals: true });
  return ag;
}

export function recalculateOrigin(ag, opts = {}) {
  if (!ag) return;
  ag.attrs = ag.attrs || { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 };
  ag.skills = ag.skills || {};
  Object.keys(ag.skills).forEach(k => {
    if (ag.skills[k]) ag.skills[k].train = 0;
  });

  const orig = ORIGINS.find(o => o.name === (ag.origin || ""));
  if (orig) {
    (orig.skills || []).forEach(skName => {
      ag.skills[skName] = ag.skills[skName] || { attr: "INT", train: 0, bonus: 0 };
      ag.skills[skName].train = Math.max(Number(ag.skills[skName].train) || 0, 5);
    });

    const limit = Number(orig.choiceCount) || 0;
    const pool = orig.choicePool || [];
    const validChoices = (ag.originChosenSkills || []).filter(s => pool.includes(s)).slice(0, limit);
    ag.originChosenSkills = validChoices;

    validChoices.forEach(skName => {
      ag.skills[skName] = ag.skills[skName] || { attr: "INT", train: 0, bonus: 0 };
      ag.skills[skName].train = Math.max(Number(ag.skills[skName].train) || 0, 5);
    });
  }

  const calc = computeVitalsByNex(ag);
  ag.peTurn = calc.peTurn;

  if (opts.forceVitals || !ag.manualVitals) {
    const prevPvMax = Number(ag.pvMax) || calc.pvMax;
    const prevPeMax = Number(ag.peMax) || calc.peMax;
    const prevSanMax = Number(ag.sanMax) || calc.sanMax;

    ag.pvMax = calc.pvMax;
    ag.peMax = calc.peMax;
    ag.sanMax = calc.sanMax;

    ag.pvCur = (ag.pvCur === undefined || ag.pvCur === prevPvMax || opts.forceVitals) ? calc.pvMax : Math.min(ag.pvCur, calc.pvMax);
    ag.peCur = (ag.peCur === undefined || ag.peCur === prevPeMax || opts.forceVitals) ? calc.peMax : Math.min(ag.peCur, calc.peMax);
    ag.sanCur = (ag.sanCur === undefined || ag.sanCur === prevSanMax || opts.forceVitals) ? calc.sanMax : Math.min(ag.sanCur, calc.sanMax);
  }
}
