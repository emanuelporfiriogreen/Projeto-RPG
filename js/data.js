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
    name: "Amnésico",
    skills: [],
    choiceCount: 2,
    choicePool: [
      "Acrobacia", "Adestramento", "Artes", "Atletismo", "Atualidades", "Ciências",
      "Crime", "Diplomacia", "Enganação", "Fortitude", "Furtividade", "Iniciativa",
      "Intimidação", "Intuição", "Investigação", "Luta", "Medicina", "Ocultismo",
      "Percepção", "Pilotagem", "Pontaria", "Profissão", "Reflexos", "Religião",
      "Sobrevivência", "Tática", "Tecnologia", "Vontade"
    ],
    power: "Lembranças Fragmentadas",
    desc: "O mestre define ou você escolhe perícias e memórias recuperadas em cena."
  },
  {
    name: "Artista",
    skills: ["Artes", "Enganação"],
    power: "Magnum Opus",
    desc: "Recebe bônus em testes relacionados à sua arte ou influência social."
  },
  {
    name: "Atleta",
    skills: ["Acrobacia", "Atletismo"],
    power: "110%",
    desc: "Pode gastar PE para somar bônus em testes físicos ou deslocamento."
  },
  {
    name: "Chef",
    skills: ["Fortitude", "Profissão"],
    power: "Ingrediente Secreto",
    desc: "Prepara refeições que concedem PE temporários ou bônus em cenas de interlúdio."
  },
  {
    name: "Criminoso",
    skills: ["Crime", "Furtividade"],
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
    name: "Desgarrado",
    skills: ["Fortitude", "Sobrevivência"],
    power: "Calejado",
    desc: "Recebe PV extras ou resistência em ambientes hostis."
  },
  {
    name: "Engenheiro",
    skills: ["Profissão", "Tecnologia"],
    power: "Ferramenta Favorita",
    desc: "Reduz categoria de um item favorito e aprimora equipamentos."
  },
  {
    name: "Executivo",
    skills: ["Diplomacia", "Profissão"],
    power: "Processo Otimizado",
    desc: "Ganha recursos extras ou facilita testes em cenas sociais/investigativas."
  },
  {
    name: "Investigador",
    skills: ["Investigação", "Percepção"],
    power: "Faro para Pistas",
    desc: "Recebe bônus ao analisar cenas, documentos e evidências."
  },
  {
    name: "Lutador",
    skills: ["Luta", "Reflexos"],
    power: "Mão Pesada",
    desc: "+2 de dano corpo a corpo pelas mãos."
  },
  {
    name: "Militar",
    skills: ["Pontaria", "Tática"],
    power: "Para Bellum",
    desc: "Recebe bônus de dano com armas de fogo em cenas de combate."
  },
  {
    name: "Operário",
    skills: ["Fortitude", "Profissão"],
    power: "Ferramenta de Trabalho",
    desc: "Aplica bônus de arma simples/ferramenta em testes relacionados."
  },
  {
    name: "Policial",
    skills: ["Percepção", "Pontaria"],
    power: "Patrulha",
    desc: "+2 em Defesa em cenas de investigação ou combate urbano."
  },
  {
    name: "Religioso",
    skills: ["Religião", "Vontade"],
    power: "Acalentar",
    desc: "Auxilia aliados a recuperar sanidade ou resistir ao medo."
  },
  {
    name: "Servidor Público",
    skills: ["Intuição", "Vontade"],
    power: "Espírito Cívico",
    desc: "Ganha bônus ao ajudar aliados em testes estendidos ou de resistência."
  },
  {
    name: "Teórico da Conspiração",
    skills: ["Investigação", "Ocultismo"],
    power: "Eu Já Sabia",
    desc: "Recebe resistência a dano mental/paranormal em situações específicas."
  },
  {
    name: "T.I.",
    skills: ["Investigação", "Tecnologia"],
    power: "Motor de Busca",
    desc: "Facilita consultas técnicas, sistemas e redes durante investigações."
  },
  {
    name: "Trabalhador Rural",
    skills: ["Adestramento", "Sobrevivência"],
    power: "Desbravador",
    desc: "Melhora deslocamento e testes em terrenos naturais."
  },
  {
    name: "Trambiqueiro",
    skills: ["Crime", "Enganação"],
    power: "Impostor",
    desc: "Facilita disfarces, blefes e infiltrações."
  },
  {
    name: "Universitário",
    skills: ["Atualidades", "Investigação"],
    power: "Dedicação",
    desc: "+1 PE adicional e bônus em testes de conhecimento."
  },
  {
    name: "Vítima",
    skills: ["Reflexos", "Vontade"],
    power: "Cicatrizes Psicológicas",
    desc: "Recebe PE extras ao lidar com traumas e cenas de terror."
  },

  // Sobrevivendo ao Horror (confirmadas)
  {
    name: "Astronauta",
    skills: ["Ciências", "Fortitude"],
    power: "Superar o Cosmos",
    desc: "Treinamento extremo para ambientes hostis e isolamento."
  },
  {
    name: "Chef do Outro Lado",
    skills: ["Ocultismo", "Profissão"],
    power: "Gastronomia Profana",
    desc: "Prepara refeições com ingredientes anômalos e efeitos paranormais."
  },
  {
    name: "Colegial",
    skills: ["Atualidades", "Tecnologia"],
    power: "Poder da Juventude",
    desc: "Recupera recursos ou ganha bônus em cenas de grupo."
  },
  {
    name: "Dublê",
    skills: ["Acrobacia", "Pilotagem"],
    power: "Corpo Treinado",
    desc: "Acostumado a quedas, manobras arriscadas e cenas de ação."
  },
  {
    name: "Espírito",
    skills: ["Intuição", "Ocultismo"],
    power: "Eco do Outro Lado",
    desc: "Vínculo incomum com o paranormal e fenômenos espirituais."
  },
  {
    name: "Experimento",
    skills: ["Atletismo", "Fortitude"],
    power: "Mutação",
    desc: "Alterações físicas ou mentais decorrentes de experimentos."
  },
  {
    name: "Personal Trainer",
    skills: ["Atletismo", "Medicina"],
    power: "Treino Intensivo",
    desc: "Orienta e melhora o desempenho físico dos aliados."
  },
  {
    name: "Professor",
    skills: ["Ciências", "Diplomacia"],
    power: "Lição Prática",
    desc: "Ajuda aliados em testes de perícia e investigação."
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
    { name: "
