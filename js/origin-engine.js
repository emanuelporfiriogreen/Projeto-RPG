import { SKILL_DEFS, ORIGINS } from "./data.js";

export function createDefaultAgent(name = "Agente 01") {
  const skills = {};
  SKILL_DEFS.forEach(s => {
    skills[s.name] = { attr: s.attr, train: 0, bonus: 0 };
  });
  return {
    id: "ag_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    name,
    player: "",
    origin: "",
    class: "Combatente",
    trail: "",
    nex: 5,
    rank: "Recruta",
    attrs: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
    peTurn: 1,
    pvCur: 20,
    pvMax: 20,
    peCur: 2,
    peMax: 2,
    sanCur: 12,
    sanMax: 12,
    def: 11,
    block: 0,
    dodge: 11,
    move: "9m",
    originApplied: {
      skills: [],
      powerName: "",
      pvBonus: 0,
      peBonus: 0,
      peTurnBonus: 0,
      sanBonus: 0,
      defBonus: 0,
      dodgeBonus: 0
    },
    skills,
    damages: [{ name: "Faca", formula: "1d4", critRange: 19, critMult: 2, type: "Corte" }],
    rituals: [],
    powers: [],
    inventory: [],
    notes: ""
  };
}

export function recalculateOrigin(ag) {
  if (!ag) return;
  ag.skills = ag.skills || {};
  ag.powers = ag.powers || [];
  const prev = ag.originApplied || {
    skills: [],
    powerName: "",
    pvBonus: 0,
    peBonus: 0,
    peTurnBonus: 0,
    sanBonus: 0,
    defBonus: 0,
    dodgeBonus: 0
  };

  (prev.skills || []).forEach(skName => {
    if (ag.skills[skName] && Number(ag.skills[skName].train) === 5) {
      ag.skills[skName].train = 0;
    }
  });
  if (prev.powerName) {
    ag.powers = ag.powers.filter(p => p.name !== prev.powerName);
  }
  ag.pvMax = Math.max(1, (Number(ag.pvMax) || 20) - (Number(prev.pvBonus) || 0));
  ag.peMax = Math.max(1, (Number(ag.peMax) || 2) - (Number(prev.peBonus) || 0));
  ag.peTurn = Math.max(1, (Number(ag.peTurn) || 1) - (Number(prev.peTurnBonus) || 0));
  ag.sanMax = Math.max(1, (Number(ag.sanMax) || 12) - (Number(prev.sanBonus) || 0));
  ag.def = Math.max(0, (Number(ag.def) || 11) - (Number(prev.defBonus) || 0));
  ag.dodge = Math.max(0, (Number(ag.dodge) || 11) - (Number(prev.dodgeBonus) || 0));

  const orig = ORIGINS.find(o => o.name === (ag.origin || ""));
  const nextApplied = {
    skills: [],
    powerName: "",
    pvBonus: 0,
    peBonus: 0,
    peTurnBonus: 0,
    sanBonus: 0,
    defBonus: 0,
    dodgeBonus: 0
  };

  if (orig && orig.name) {
    (orig.skills || []).forEach(skName => {
      if (!ag.skills[skName]) {
        const def = SKILL_DEFS.find(s => s.name === skName);
        ag.skills[skName] = { attr: def ? def.attr : "INT", train: 5, bonus: 0 };
        nextApplied.skills.push(skName);
      } else if ((Number(ag.skills[skName].train) || 0) < 5) {
        ag.skills[skName].train = 5;
        nextApplied.skills.push(skName);
      }
    });

    const calc = typeof orig.calc === "function" ? orig.calc(ag) : {};
    nextApplied.pvBonus = Number(calc.pvBonus) || 0;
    nextApplied.peBonus = Number(calc.peBonus) || 0;
    nextApplied.peTurnBonus = Number(calc.peTurnBonus) || 0;
    nextApplied.sanBonus = Number(calc.sanBonus) || 0;
    nextApplied.defBonus = Number(calc.defBonus) || 0;
    nextApplied.dodgeBonus = Number(calc.dodgeBonus) || 0;

    ag.pvMax = Math.max(1, (Number(ag.pvMax) || 20) + nextApplied.pvBonus);
    ag.peMax = Math.max(1, (Number(ag.peMax) || 2) + nextApplied.peBonus);
    ag.peTurn = Math.max(1, (Number(ag.peTurn) || 1) + nextApplied.peTurnBonus);
    if (typeof calc.sanMax === "number") {
      ag.sanMax = calc.sanMax;
    } else {
      ag.sanMax = Math.max(1, (Number(ag.sanMax) || 12) + nextApplied.sanBonus);
    }
    ag.def = Math.max(0, (Number(ag.def) || 11) + nextApplied.defBonus);
    ag.dodge = Math.max(0, (Number(ag.dodge) || 11) + nextApplied.dodgeBonus);

    if (orig.power && !ag.powers.some(p => p.name === orig.power)) {
      ag.powers.push({ name: orig.power, source: `Origem (${orig.name})`, desc: orig.desc });
      nextApplied.powerName = orig.power;
    }
  }

  ag.originApplied = nextApplied;
}
