export const SKILL_DEFS = [
  { name: "Acrobacia", attr: "AGI" },
  { name: "Adestramento", attr: "PRE" },
  { name: "Artes", attr: "PRE" },
  { name: "Atletismo", attr: "FOR" },
  { name: "Atualidades", attr: "INT" },
  { name: "Ciências", attr: "INT" },
  { name: "Crime", attr: "AGI" },
  { name: "Diplomacia", attr: "PRE" },
  { name: "Enganação", attr: "PRE" },
  { name: "Fortitude", attr: "VIG" },
  { name: "Furtividade", attr: "AGI" },
  { name: "Iniciativa", attr: "AGI" },
  { name: "Intimidação", attr: "PRE" },
  { name: "Intuição", attr: "PRE" },
  { name: "Investigação", attr: "INT" },
  { name: "Luta", attr: "FOR" },
  { name: "Medicina", attr: "INT" },
  { name: "Ocultismo", attr: "INT" },
  { name: "Percepção", attr: "PRE" },
  { name: "Pilotagem", attr: "AGI" },
  { name: "Pontaria", attr: "AGI" },
  { name: "Profissão", attr: "INT" },
  { name: "Reflexos", attr: "AGI" },
  { name: "Religião", attr: "PRE" },
  { name: "Sobrevivência", attr: "INT" },
  { name: "Tática", attr: "INT" },
  { name: "Tecnologia", attr: "INT" },
  { name: "Vontade", attr: "PRE" }
];

export const ORIGINS = [
  { name: "", skills: [], power: "", desc: "" },
  {
    name: "Acadêmico",
    skills: ["Ciências", "Investigação"],
    power: "Saber é Poder",
    desc: "Quando faz um teste usando Intelecto, pode gastar 2 PE para somar +5."
  },
  {
    name: "Agente de Saúde",
    skills: ["Intuição", "Medicina"],
    power: "Técnica Medicinal",
    desc: "Cura adicional ao estabilizar ou tratar ferimentos."
  },
  {
    name: "Criminoso",
    skills: ["Crime", "Furtividade"],
    choiceCount: 1,
    choicePool: ["Investigação", "Acrobacia", "Intimidação"],
    power: "O Crime Compensa",
    desc: "No início de uma missão, recebe um item extra com categoria reduzida em I."
  },
  {
    name: "Cultista Arrependido",
    skills: ["Ocultismo", "Religião"],
    power: "Traços do Outro Lado",
    desc: "Começa com um poder paranormal e sanidade inicial reduzida."
  },
  {
    name: "Lutador",
    skills: ["Luta", "Reflexos"],
    power: "Mão Pesada",
    desc: "+2 de dano corpo a corpo pelas mãos."
  },
  {
    name: "Policial",
    skills: ["Percepção", "Pontaria"],
    power: "Patrulha",
    desc: "+2 em Defesa em cenas de investigação ou combate urbano."
  },
  {
    name: "Teórico da Conspiração",
    skills: ["Investigação", "Ocultismo"],
    choiceCount: 1,
    choicePool: ["Tecnologia", "Atualidades"],
    power: "Eu Já Sabia",
    desc: "Recebe resistência a dano mental/paranormal em situações específicas."
  }
];

export const WEAPON_CATALOG = [
  { name: "Faca", formula: "1d4", critRange: 19, critMult: 2, type: "Ágil" },
  { name: "Bastão", formula: "1d6", critRange: 20, critMult: 2, type: "Impacto" },
  { name: "Machadinha", formula: "1d6", critRange: 20, critMult: 3, type: "Corte" },
  { name: "Katana", formula: "1d10", critRange: 19, critMult: 2, type: "Corte" },
  { name: "Pistola", formula: "1d12", critRange: 18, critMult: 2, type: "Balístico" },
  { name: "Revólver", formula: "2d6", critRange: 19, critMult: 3, type: "Balístico" },
  { name: "Espingarda", formula: "4d6", critRange: 20, critMult: 3, type: "Balístico" },
  { name: "Rifle de Assalto", formula: "2d10", critRange: 19, critMult: 3, type: "Balístico" }
];

export const RITUALS_BY_CIRCLE = {
  "1º": [
    { name: "Amaldiçoar Arma", element: "Sangue", cost: "1 PE", damage: "1d6", desc: "A arma causa +1d6 de dano do elemento escolhido." },
    { name: "Cicatrização", element: "Morte", cost: "1 PE", damage: "", desc: "Recupera PV de um alvo tocado (envelhecimento)." },
    { name: "Decadência", element: "Morte", cost: "1 PE", damage: "2d8+2", desc: "Toque necrosante que causa dano de Morte." },
    { name: "Eletrocussão", element: "Energia", cost: "1 PE", damage: "3d6", desc: "Descarga elétrica em alcance curto." }
  ],
  "2º": [
    { name: "Velocidade Mortal", element: "Morte", cost: "3 PE", damage: "", desc: "Concede ação padrão ou de movimento extra por turno." },
    { name: "Descarnar", element: "Sangue", cost: "3 PE", damage: "4d6", desc: "Dilacera o alvo com dano de Sangue." }
  ],
  "3º": [
    { name: "Salto Fantasma", element: "Energia", cost: "6 PE", damage: "", desc: "Teleporte de curto alcance com reação defensiva." },
    { name: "Tentáculos de Lodo", element: "Morte", cost: "6 PE", damage: "4d6", desc: "Área de lodo que agarra e causa dano contínuo." }
  ],
  "4º": [
    { name: "Medo Tangível", element: "Medo", cost: "10 PE", damage: "8d8", desc: "Manifestação extrema do elemento de Medo." }
  ]
};

export const CLASS_POWERS_CATALOG = {
  Combatente: [
    { name: "Ataque Especial", source: "Classe", peCost: 2, nex: 5, desc: "Gaste PE para ganhar +5 no ataque ou dano." },
    { name: "Guerreiro (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Guerreiro." },
    { name: "Operações Especiais (Trilha)", source: "Trilha", peCost: 2, nex: 10, desc: "Acesso à trilha de Operações Especiais." },
    { name: "Ataque Extra", source: "Classe", peCost: 2, nex: 15, desc: "Realiza um ataque adicional com arma." },
    { name: "Golpe Demolidor", source: "Classe", peCost: 1, nex: 25, desc: "Aumenta o dano de impacto em cena." },
    { name: "Potência Máxima", source: "Classe", peCost: 3, nex: 40, desc: "Maximiza dados de dano de um ataque." }
  ],
  Especialista: [
    { name: "Eclético", source: "Classe", peCost: 2, nex: 5, desc: "Treinamento temporário em uma perícia." },
    { name: "Infiltrador (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Infiltrador." },
    { name: "Técnico (Trilha)", source: "Trilha", peCost: 1, nex: 10, desc: "Acesso à trilha de Técnico." },
    { name: "Perito", source: "Classe", peCost: 2, nex: 15, desc: "Soma dado extra em teste pericial." },
    { name: "Mestre em Armadilhas", source: "Classe", peCost: 2, nex: 25, desc: "Prepara armadilhas com bônus." },
    { name: "Engenhosidade Suprema", source: "Classe", peCost: 3, nex: 40, desc: "Reduz custos de testes técnicos." }
  ],
  Ocultista: [
    { name: "Escolhido pelo Outro Lado", source: "Classe", peCost: 0, nex: 5, desc: "Aprende ritual extra e reduz custo de PE." },
    { name: "Conduíte (Trilha)", source: "Trilha", peCost: 1, nex: 10, desc: "Acesso à trilha de Conduíte." },
    { name: "Flagelador (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Flagelador." },
    { name: "Graduado (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Graduado." },
    { name: "Camuflar Ocultismo", source: "Classe", peCost: 1, nex: 15, desc: "Esconde sinais de conjuração." },
    { name: "Fluxo de Poder", source: "Classe", peCost: 2, nex: 25, desc: "Mantém efeito sustentado com desconto." },
    { name: "Afinidade Paranormal", source: "Classe", peCost: 3, nex: 40, desc: "Potencializa rituais do elemento." }
  ],
  Mundano: [
    { name: "Sobrevivente", source: "Classe", peCost: 0, nex: 5, desc: "Instinto de preservação em cena." }
  ]
};

export const PARANORMAL_POWERS = [
  { name: "Afortunado", source: "Sangue", peCost: 2, nex: 15, desc: "Refaz teste falho pagando PE." },
  { name: "Potencial Recompensa", source: "Morte", peCost: 0, nex: 15, desc: "Ganha recurso temporário em cenas críticas." },
  { name: "Expandir Conhecimento", source: "Conhecimento", peCost: 2, nex: 25, desc: "Aprende poder de outra classe ou perícia." },
  { name: "Carga de Energia", source: "Energia", peCost: 2, nex: 40, desc: "Adiciona dano elétrico extra." }
];

export const ITEMS_BY_CATEGORY = {
  Operacionais: [
    { name: "Kit de Perícia", cat: "I", spaces: 1, desc: "Bônus em testes de investigação e ciências." },
    { name: "Lanterna Tática", cat: "I", spaces: 1, desc: "Ilumina área escura sem ocupar 2 mãos." },
    { name: "Corda (15m)", cat: "I", spaces: 1, desc: "Escalada, amarração e resgate." }
  ],
  Proteções: [
    { name: "Colete Leve", cat: "I", spaces: 2, desc: "+2 de Defesa." },
    { name: "Proteção Pesada", cat: "II", spaces: 5, desc: "+5 de Defesa e RD conforme regra." }
  ],
  Explosivos: [
    { name: "Granada de Atordoamento", cat: "I", spaces: 1, desc: "Aplica condição em área." },
    { name: "C4 / Carga Explosiva", cat: "II", spaces: 1, desc: "Alto dano estrutural e em área." }
  ],
  Paranormais: [
    { name: "Amuleto Sagrado", cat: "I", spaces: 1, desc: "Foco ou bônus em resistência/ocultismo." },
    { name: "Componente Ritualístico", cat: "0", spaces: 1, desc: "Necessário para conjurar rituais." }
  ]
};
