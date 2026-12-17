export function effectiveCritThreshold(baseRange, threatBonus) {
  const raw = (Number(baseRange) || 20) + (Number(threatBonus) || 0);
  return Math.max(1, Math.min(20, raw));
}

export function parseDiceFormula(formula) {
  const m = (formula || "").replace(/\s+/g, "").match(/^(\d+)d(\d+)([+-]\d+)?$/i);
  if (!m) return null;
  return {
    qtd: Math.max(1, Number(m[1])),
    faces: Math.max(2, Number(m[2])),
    mod: Number(m[3] || 0)
  };
}

export function rollAttributePool(attr, attrValue) {
  const count = Number(attrValue) || 0;
  const diceCount = count === 0 ? 2 : count;
  const rolls = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 20) + 1);
  const chosen = count === 0 ? Math.min(...rolls) : Math.max(...rolls);
  return {
    label: `Atributo ${attr}`,
    total: chosen,
    detail: `[${rolls.join(", ")}]`,
    crit: chosen === 20,
    fumble: chosen === 1
  };
}

export function rollSkillPool(ag, skillName, extraBonus = 0, customLabel = null) {
  const sk = (ag.skills && ag.skills[skillName]) || { attr: "AGI", train: 0, bonus: 0 };
  const count = Number((ag.attrs && ag.attrs[sk.attr]) || 0);
  const diceCount = count === 0 ? 2 : count;
  const rolls = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 20) + 1);
  const chosen = count === 0 ? Math.min(...rolls) : Math.max(...rolls);
  const mod = (Number(sk.train) || 0) + (Number(sk.bonus) || 0) + (Number(extraBonus) || 0);
  return {
    label: customLabel || `${skillName} (${sk.attr})`,
    total: chosen + mod,
    detail: `[${rolls.join(", ")}] → ${chosen} + ${mod}`,
    crit: chosen === 20,
    fumble: chosen === 1
  };
}

export function rollDamageFormula(formula, label, opts = {}) {
  const parsed = parseDiceFormula(formula);
  if (!parsed) return null;

  const mult = opts.isCrit ? Math.max(1, Number(opts.critMult) || 2) : 1;
  const totalDice = parsed.qtd * mult;
  const rolls = Array.from({ length: totalDice }, () => Math.floor(Math.random() * parsed.faces) + 1);
  const sum = rolls.reduce((a, b) => a + b, 0) + parsed.mod;
  const modStr = parsed.mod >= 0 ? `+${parsed.mod}` : `${parsed.mod}`;
  const effectiveFormula = `${totalDice}d${parsed.faces}${parsed.mod !== 0 ? modStr : ""}`;
  const critTag = opts.isCrit ? ` [CRÍTICO x${mult}]` : "";
  const thresholdText = opts.critRange
    ? ` • Margem: ${effectiveCritThreshold(opts.critRange, opts.threatBonus)}`
    : "";

  return {
    label: `${label}${critTag}`,
    total: sum,
    detail: `${effectiveFormula} → [${rolls.join(", ")}]${parsed.mod !== 0 ? ` ${parsed.mod >= 0 ? "+" : ""}${parsed.mod}` : ""}${thresholdText}`,
    crit: Boolean(opts.isCrit),
    fumble: false
  };
}
