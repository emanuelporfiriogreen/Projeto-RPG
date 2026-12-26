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

const ALL_SKILLS = SKILL_DEFS.map((s) => s.name);

export const ORIGINS = [
  { name: "", skills: [], power: "", desc: "" },
  { name: "Acadêmico", skills: ["Ciências", "Investigação"], power: "Saber é Poder", desc: "Ao usar Intelecto, pode gastar 2 PE para somar +5 no teste." },
  { name: "Agente de Saúde", skills: ["Intuição", "Medicina"], power: "Técnica Medicinal", desc: "Aumenta a cura ao estabilizar ou tratar ferimentos." },
  { name: "Amnésico", skills: [], choiceCount: 2, choicePool: ALL_SKILLS, power: "Lembranças Fragmentadas", desc: "Escolha perícias e recupere memórias em cena conforme o Mestre." },
  { name: "Artista", skills: ["Artes", "Enganação"], power: "Magnum Opus", desc: "Bônus em testes ligados à sua arte ou influência." },
  { name: "Atleta", skills: ["Acrobacia", "Atletismo"], power: "110%", desc: "Gasta PE para somar bônus em testes físicos ou deslocamento." },
  { name: "Chef", skills: ["Fortitude", "Profissão"], power: "Ingrediente Secreto", desc: "Prepara refeições com bônus ou PE temporários no interlúdio." },
  { name: "Criminoso", skills: ["Crime", "Furtividade"], power: "O Crime Compensa", desc: "Recebe um item extra com categoria reduzida em I no início da missão." },
  { name: "Cultista Arrependido", skills: ["Ocultismo", "Religião"], power: "Traços do Outro Lado", desc: "Começa com um poder paranormal e ajuste inicial de sanidade." },
  { name: "Desgarrado", skills: ["Fortitude", "Sobrevivência"], power: "Calejado", desc: "Aumenta resistência e sobrevivência em ambientes hostis." },
  { name: "Engenheiro", skills: ["Profissão", "Tecnologia"], power: "Ferramenta Favorita", desc: "Reduz categoria de um item favorito e facilita reparos." },
  { name: "Executivo", skills: ["Diplomacia", "Profissão"], power: "Processo Otimizado", desc: "Facilita testes sociais/investigativos e recursos de operação." },
  { name: "Investigador", skills: ["Investigação", "Percepção"], power: "Faro para Pistas", desc: "Vantagem na análise de cenas, vestígios e documentos." },
  { name: "Lutador", skills: ["Luta", "Reflexos"], power: "Mão Pesada", desc: "+2 de dano corpo a corpo desarmado." },
  { name: "Militar", skills: ["Pontaria", "Tática"], power: "Para Bellum", desc: "Bônus de dano com armas de fogo em combate." },
  { name: "Operário", skills: ["Fortitude", "Profissão"], power: "Ferramenta de Trabalho", desc: "Aplica bônus de ferramenta/arma simples em testes." },
  { name: "Policial", skills: ["Percepção", "Pontaria"], power: "Patrulha", desc: "+2 em Defesa em cenas urbanas ou de investigação." },
  { name: "Religioso", skills: ["Religião", "Vontade"], power: "Acalentar", desc: "Auxilia aliados a recuperar sanidade ou resistir ao medo." },
  { name: "Servidor Público", skills: ["Intuição", "Vontade"], power: "Espírito Cívico", desc: "Bônus ao apoiar aliados em testes estendidos ou resistência." },
  { name: "Teórico da Conspiração", skills: ["Investigação", "Ocultismo"], power: "Eu Já Sabia", desc: "Resistência a efeitos mentais/paranormais em situações específicas." },
  { name: "T.I.", skills: ["Investigação", "Tecnologia"], power: "Motor de Busca", desc: "Facilita consultas técnicas, sistemas e redes." },
  { name: "Trabalhador Rural", skills: ["Adestramento", "Sobrevivência"], power: "Desbravador", desc: "Melhora deslocamento e testes em áreas naturais." },
  { name: "Trambiqueiro", skills: ["Crime", "Enganação"], power: "Impostor", desc: "Facilita disfarces, blefes e infiltrações." },
  { name: "Universitário", skills: ["Atualidades", "Investigação"], power: "Dedicação", desc: "+1 PE adicional e apoio em testes de conhecimento." },
  { name: "Vítima", skills: ["Reflexos", "Vontade"], power: "Cicatrizes Psicológicas", desc: "Recursos extras ao lidar com traumas e cenas de terror." },
  { name: "Astronauta", skills: ["Ciências", "Fortitude"], power: "Superar o Cosmos", desc: "Adaptação a ambientes hostis e isolamento prolongado." },
  { name: "Chef do Outro Lado", skills: ["Ocultismo", "Profissão"], power: "Gastronomia Profana", desc: "Refeições com ingredientes anômalos e efeitos paranormais." },
  { name: "Colegial", skills: ["Atualidades", "Tecnologia"], power: "Poder da Juventude", desc: "Bônus e recuperação em cenas de grupo." },
  { name: "Dublê", skills: ["Acrobacia", "Pilotagem"], power: "Corpo Treinado", desc: "Resistência e manobras em quedas e cenas de ação." },
  { name: "Espírito", skills: ["Intuição", "Ocultismo"], power: "Eco do Outro Lado", desc: "Vínculo incomum com fenômenos paranormais." },
  { name: "Experimento", skills: ["Atletismo", "Fortitude"], power: "Mutação", desc: "Alterações físicas ou mentais decorrentes de experimentos." },
  { name: "Personal Trainer", skills: ["Atletismo", "Medicina"], power: "Treino Intensivo", desc: "Melhora condicionamento físico de aliados." },
  { name: "Professor", skills: ["Ciências", "Diplomacia"], power: "Lição Prática", desc: "Apoia aliados em testes de perícia e investigação." }
];

export const WEAPON_CATALOG = [
  // Armas Simples — Corpo a Corpo
  { name: "Faca", formula: "1d4", critRange: 19, critMult: 2, type: "Ágil" },
  { name: "Punhal", formula: "1d4", critRange: 19, critMult: 3, type: "Ágil" },
  { name: "Bastão", formula: "1d6", critRange: 20, critMult: 2, type: "Impacto" },
  { name: "Cassetete", formula: "1d6", critRange: 20, critMult: 2, type: "Impacto" },
  { name: "Machete", formula: "1d6", critRange: 19, critMult: 2, type: "Corte" },
  { name: "Lança", formula: "1d6", critRange: 20, critMult: 2, type: "Perfuração" },
  { name: "Machadinha", formula: "1d6", critRange: 20, critMult: 3, type: "Corte" },
  // Armas Simples — Disparo / Arremesso
  { name: "Arco Curto", formula: "1d6", critRange: 20, critMult: 3, type: "Balístico" },
  { name: "Besta Leve", formula: "1d8", critRange: 19, critMult: 2, type: "Balístico" },
  // Armas Táticas — Corpo a Corpo
  { name: "Corrente", formula: "1d8", critRange: 20, critMult: 2, type: "Impacto" },
  { name: "Espada", formula: "1d8", critRange: 19, critMult: 2, type: "Corte" },
  { name: "Florete", formula: "1d6", critRange: 18, critMult: 2, type: "Perfuração" },
  { name: "Machado", formula: "1d8", critRange: 20, critMult: 3, type: "Corte" },
  { name: "Martelo", formula: "1d8", critRange: 20, critMult: 2, type: "Impacto" },
  { name: "Nunchaku", formula: "1d8", critRange: 20, critMult: 2, type: "Impacto" },
  { name: "Acha", formula: "1d12", critRange: 20, critMult: 3, type: "Corte" },
  { name: "Gadanho", formula: "2d4", critRange: 20, critMult: 4, type: "Corte" },
  { name: "Katana", formula: "1d10", critRange: 19, critMult: 2, type: "Corte" },
  { name: "Marreta", formula: "3d4", critRange: 20, critMult: 2, type: "Impacto" },
  { name: "Montante", formula: "2d6", critRange: 19, critMult: 2, type: "Corte" },
  { name: "Motosserra", formula: "3d6", critRange: 20, critMult: 2, type: "Corte" },
  // Armas Táticas — Fogo
  { name: "Pistola", formula: "1d12", critRange: 18, critMult: 2, type: "Balístico" },
  { name: "Revólver", formula: "2d6", critRange: 19, critMult: 3, type: "Balístico" },
  { name: "Submetralhadora", formula: "2d6", critRange: 19, critMult: 3, type: "Balístico" },
  { name: "Espingarda", formula: "4d6", critRange: 20, critMult: 3, type: "Balístico" },
  { name: "Fuzil de Caça", formula: "2d8", critRange: 19, critMult: 3, type: "Balístico" },
  { name: "Fuzil de Assalto", formula: "2d10", critRange: 19, critMult: 3, type: "Balístico" },
  { name: "Fuzil de Precisão", formula: "2d10", critRange: 19, critMult: 3, type: "Balístico" },
  { name: "Metralhadora", formula: "2d12", critRange: 19, critMult: 3, type: "Balístico" },
  // Armas Pesadas
  { name: "Lança-Chamas", formula: "6d6", critRange: 20, critMult: 2, type: "Fogo" },
  { name: "Bazuca / Lança-Foguetes", formula: "10d8", critRange: 20, critMult: 2, type: "Impacto" }
];

export const RITUALS_BY_CIRCLE = {
  "1º": [
    { name: "Amaldiçoar Arma", element: "Sangue", cost: "1 PE", damage: "1d6", desc: "A arma causa +1d6 de dano do elemento escolhido." },
    { name: "Amaldiçoar Tecnologia", element: "Energia", cost: "1 PE", damage: "", desc: "Aprimora arma de fogo ou acessório tecnológico em cena." },
    { name: "Cicatrização", element: "Morte", cost: "1 PE", damage: "", desc: "Recupera PV de um alvo tocado (envelhecimento)." },
    { name: "Coincidência Forçada", element: "Energia", cost: "1 PE", damage: "", desc: "Concede +2 em testes de perícia por uma cena." },
    { name: "Consumir Manancial", element: "Morte", cost: "1 PE", damage: "2d6", desc: "Drena energia vital de seres próximos e gera PV temporário." },
    { name: "Decadência", element: "Morte", cost: "1 PE", damage: "2d8+2", desc: "Toque necrosante que causa dano de Morte." },
    { name: "Definhar", element: "Morte", cost: "1 PE", damage: "", desc: "Deixa o alvo fatigado ou exausto." },
    { name: "Distorção Temporal", element: "Energia", cost: "1 PE", damage: "", desc: "Altera percepção de tempo e reações defensivas." },
    { name: "Eletrocussão", element: "Energia", cost: "1 PE", damage: "3d6", desc: "Descarga elétrica em alcance curto." },
    { name: "Embaralhar", element: "Energia", cost: "1 PE", damage: "", desc: "Cria cópias ilusórias que aumentam Defesa." },
    { name: "Enfeitiçar", element: "Conhecimento", cost: "1 PE", damage: "", desc: "Torna o alvo prestativo em interações sociais." },
    { name: "Espirais da Perdição", element: "Morte", cost: "1 PE", damage: "", desc: "Penaliza ataques do alvo com espirais temporais." },
    { name: "Fortalecimento Sensorial", element: "Conhecimento", cost: "1 PE", damage: "", desc: "Aumenta percepção e resistência a emboscadas." },
    { name: "Hemofagia", element: "Sangue", cost: "1 PE", damage: "2d6", desc: "Causa dano de Sangue e recupera metade em PV." },
    { name: "Luz", element: "Energia", cost: "1 PE", damage: "", desc: "Ilumina área com foco de energia." },
    { name: "Ódio Incontrolável", element: "Sangue", cost: "1 PE", damage: "", desc: "Concede ataque extra e RD, mas impede ações cautelosas." },
    { name: "Ouvir os Sussurros", element: "Conhecimento", cost: "1 PE", damage: "", desc: "Consulta entidades sobre pistas ou perigos." },
    { name: "Participação Perturbadora", element: "Conhecimento", cost: "1 PE", damage: "", desc: "Aplica penalidade mental e distração em um alvo." },
    { name: "Polarização Caótica", element: "Energia", cost: "1 PE", damage: "", desc: "Manipula objetos metálicos à distância." },
    { name: "Proteção contra Rituais", element: "Conhecimento", cost: "1 PE", damage: "", desc: "Concede bônus em testes de resistência a rituais." },
    { name: "Ritual de Sangue (Armadura de Sangue)", element: "Sangue", cost: "1 PE", damage: "", desc: "Cria carapaça de sangue que soma +5 na Defesa." },
    { name: "Tecer Segredos", element: "Conhecimento", cost: "1 PE", damage: "", desc: "Revela informações ocultas em documentos ou falas." },
    { name: "Terceiro Olho", element: "Conhecimento", cost: "1 PE", damage: "", desc: "Permite enxergar auras paranormais e invisibilidade." }
  ],
  "2º": [
    { name: "Aprimorar Físico", element: "Sangue", cost: "3 PE", damage: "", desc: "Aumenta Agilidade ou Força em +1 por uma cena." },
    { name: "Camuflagem Ilusória", element: "Energia", cost: "3 PE", damage: "", desc: "Gera ilusão que concede camuflagem ao alvo." },
    { name: "Chamas do Caos", element: "Energia", cost: "3 PE", damage: "4d6", desc: "Controla chamas intensas com dano de Energia." },
    { name: "Contenção Fantasmagórica", element: "Conhecimento", cost: "3 PE", damage: "", desc: "Imobiliza alvos com sigilos de contenção." },
    { name: "Descarnar", element: "Sangue", cost: "3 PE", damage: "4d6", desc: "Dilacera o alvo com dano de Sangue." },
    { name: "Dissonância Acústica", element: "Energia", cost: "3 PE", damage: "3d6", desc: "Onda sonora que causa dano e impede conjuração verbal." },
    { name: "Eco Espiral", element: "Morte", cost: "3 PE", damage: "3d6", desc: "Repete parte do dano sofrido pelo alvo no turno anterior." },
    { name: "Esconder dos Olhos", element: "Conhecimento", cost: "3 PE", damage: "", desc: "Concede invisibilidade aprimorada em cena." },
    { name: "Invisibilidade", element: "Energia", cost: "3 PE", damage: "", desc: "Torna o alvo invisível até atacar ou encerrar." },
    { name: "Localização", element: "Conhecimento", cost: "3 PE", damage: "", desc: "Indica direção de pessoa, objeto ou local conhecido." },
    { name: "Miasma Entrópico", element: "Morte", cost: "3 PE", damage: "2d6", desc: "Nuvem de decadência que causa dano e fadiga." },
    { name: "Occultis Mortis", element: "Morte", cost: "3 PE", damage: "", desc: "Cria zona de névoa que enfraquece curas." },
    { name: "Paradoxo", element: "Morte", cost: "3 PE", damage: "6d6", desc: "Implosão temporal em área com dano de Morte." },
    { name: "Poeira da Podridão", element: "Morte", cost: "3 PE", damage: "4d6", desc: "Corrói estruturas e alvos em área." },
    { name: "Repelir", element: "Energia", cost: "3 PE", damage: "", desc: "Empurra e derruba criaturas próximas." },
    { name: "Sopro do Caos", element: "Energia", cost: "3 PE", damage: "5d6", desc: "Rajada instável em cone com dano de Energia." },
    { name: "Transfigurar Água / Terra", element: "Sangue", cost: "3 PE", damage: "", desc: "Altera terreno ou líquidos para criar cobertura." },
    { name: "Velocidade Mortal", element: "Morte", cost: "3 PE", damage: "", desc: "Concede ação padrão ou de movimento extra por turno." },
    { name: "Vomitar Pestes", element: "Sangue", cost: "3 PE", damage: "3d6", desc: "Enxame de insetos que causa dano e cegueira." }
  ],
  "3º": [
    { name: "Alterar Memória", element: "Conhecimento", cost: "6 PE", damage: "", desc: "Apaga, altera ou implanta lembranças no alvo." },
    { name: "Âncora Temporal", element: "Morte", cost: "6 PE", damage: "", desc: "Impede teletransporte e alterações temporais na área." },
    { name: "Chama Negra", element: "Sangue", cost: "6 PE", damage: "6d6", desc: "Fogo rubro difícil de extinguir com dano contínuo." },
    { name: "Contato Paranormal", element: "Conhecimento", cost: "6 PE", damage: "", desc: "Comunicação profunda com entidade (custo de Sanidade)." },
    { name: "Convocação", element: "Sangue", cost: "6 PE", damage: "", desc: "Invoca criatura ou manifestação de apoio em cena." },
    { name: "Dissipar Rituais", element: "Energia", cost: "6 PE", damage: "", desc: "Anula efeitos paranormais ativos em área." },
    { name: "Fissura", element: "Morte", cost: "6 PE", damage: "6d8", desc: "Abre fenda de decadência que causa dano massivo." },
    { name: "Forma Monstruosa", element: "Sangue", cost: "6 PE", damage: "4d6", desc: "Transforma o conjurador em forma bestial com bônus." },
    { name: "Inexistir", element: "Conhecimento", cost: "6 PE", damage: "8d6", desc: "Apaga matéria e sanidade em linha ou alvo único." },
    { name: "Mão Entrópica", element: "Morte", cost: "6 PE", damage: "", desc: "Aplica penalidade grave em testes e defesas." },
    { name: "Pele de Aço", element: "Sangue", cost: "6 PE", damage: "", desc: "Concede RD elevada contra ataques físicos." },
    { name: "Salto Fantasma", element: "Energia", cost: "6 PE", damage: "", desc: "Teleporte de curto alcance com reação defensiva." },
    { name: "Tela de Ruído", element: "Energia", cost: "6 PE", damage: "", desc: "Cria barreira de PV temporários e absorção." },
    { name: "Tentáculos de Lodo", element: "Morte", cost: "6 PE", damage: "4d6", desc: "Área de lodo que agarra e causa dano contínuo." },
    { name: "Vínculo de Sangue", element: "Sangue", cost: "6 PE", damage: "", desc: "Compartilha dano ou vitalidade entre dois alvos." }
  ],
  "4º": [
    { name: "Conflagração", element: "Energia", cost: "10 PE", damage: "10d6", desc: "Explosão elemental devastadora em grande área." },
    { name: "Controle de Mente", element: "Conhecimento", cost: "10 PE", damage: "", desc: "Assume controle direto das ações de um alvo." },
    { name: "Deformação", element: "Sangue", cost: "10 PE", damage: "8d6", desc: "Distorce anatomia e terreno causando dano severo." },
    { name: "Desacelerar Impacto", element: "Morte", cost: "10 PE", damage: "", desc: "Reduz drasticamente velocidade e ataques em área." },
    { name: "Encarar o Medo", element: "Medo", cost: "10 PE", damage: "", desc: "Impõe pânico extremo e perda de Sanidade." },
    { name: "Lâmina do Medo", element: "Medo", cost: "10 PE", damage: "10d8", desc: "Manifesta arma paranormal de dano extremo." },
    { name: "Medo Tangível", element: "Medo", cost: "10 PE", damage: "8d8", desc: "Manifestação extrema do elemento de Medo." },
    { name: "Possessão", element: "Conhecimento", cost: "10 PE", damage: "", desc: "Transfere consciência para outro corpo em cena." },
    { name: "Rejeitar Névoa", element: "Morte", cost: "10 PE", damage: "", desc: "Dissolve efeitos de membrana e condições de Morte." },
    { name: "Salto Dimensional", element: "Energia", cost: "10 PE", damage: "", desc: "Teletransporte de longo alcance entre locais." },
    { name: "Símbolo de Repulsa", element: "Conhecimento", cost: "10 PE", damage: "8d6", desc: "Ativa armadilha glífica de alto impacto." }
  ]
};

export const CLASS_POWERS_CATALOG = {
  Combatente: [
    { name: "Ataque Especial", source: "Classe", peCost: 2, nex: 5, desc: "Gaste PE para ganhar +5 no ataque ou dano." },
    { name: "Guerreiro (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Guerreiro." },
    { name: "Operações Especiais (Trilha)", source: "Trilha", peCost: 2, nex: 10, desc: "Acesso à trilha de Operações Especiais." },
    { name: "Tropa de Choque (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Tropa de Choque." },
    { name: "Aniquilador (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Aniquilador." },
    { name: "Comandante de Campo (Trilha)", source: "Trilha", peCost: 1, nex: 10, desc: "Acesso à trilha de Comandante de Campo." },
    { name: "Ataque Extra", source: "Classe", peCost: 2, nex: 15, desc: "Realiza um ataque adicional com arma." },
    { name: "Golpe Demolidor", source: "Classe", peCost: 1, nex: 25, desc: "Aumenta o dano de impacto em cena." },
    { name: "Golpe Pesado", source: "Classe", peCost: 0, nex: 25, desc: "Aumenta em +1 dado o dano de armas corpo a corpo." },
    { name: "Sentido Tático", source: "Classe", peCost: 2, nex: 25, desc: "Soma Intelecto na Defesa em cena de combate." },
    { name: "Potência Máxima", source: "Classe", peCost: 3, nex: 40, desc: "Maximiza dados de dano de um ataque." },
    { name: "Sem Precedentes", source: "Classe", peCost: 3, nex: 40, desc: "Gera impacto crítico ampliado contra ameaças." }
  ],
  Especialista: [
    { name: "Eclético", source: "Classe", peCost: 2, nex: 5, desc: "Treinamento temporário em uma perícia." },
    { name: "Infiltrador (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Infiltrador." },
    { name: "Técnico (Trilha)", source: "Trilha", peCost: 1, nex: 10, desc: "Acesso à trilha de Técnico." },
    { name: "Médico de Campo (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Médico de Campo." },
    { name: "Atirador de Elite (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Atirador de Elite." },
    { name: "Negociador (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Negociador." },
    { name: "Perito", source: "Classe", peCost: 2, nex: 15, desc: "Soma dado extra em teste pericial." },
    { name: "Mestre em Armadilhas", source: "Classe", peCost: 2, nex: 25, desc: "Prepara armadilhas com bônus." },
    { name: "Mãos Leves", source: "Classe", peCost: 1, nex: 25, desc: "Saca ou guarda itens como ação livre." },
    { name: "Flashback", source: "Classe", peCost: 2, nex: 25, desc: "Requisita recurso pré-planejado em cena." },
    { name: "Engenhosidade Suprema", source: "Classe", peCost: 3, nex: 40, desc: "Reduz custos de testes técnicos." },
    { name: "Conhecimento Aplicado", source: "Classe", peCost: 2, nex: 40, desc: "Usa Intelecto no lugar de outro atributo em perícia." }
  ],
  Ocultista: [
    { name: "Escolhido pelo Outro Lado", source: "Classe", peCost: 0, nex: 5, desc: "Aprende ritual extra e reduz custo de PE." },
    { name: "Conduíte (Trilha)", source: "Trilha", peCost: 1, nex: 10, desc: "Acesso à trilha de Conduíte." },
    { name: "Flagelador (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Flagelador." },
    { name: "Graduado (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Graduado." },
    { name: "Intuitivo (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Intuitivo." },
    { name: "Lâmina Paranormal (Trilha)", source: "Trilha", peCost: 0, nex: 10, desc: "Acesso à trilha de Lâmina Paranormal." },
    { name: "Camuflar Ocultismo", source: "Classe", peCost: 1, nex: 15, desc: "Esconde sinais de conjuração." },
    { name: "Improvisar Componentes", source: "Classe", peCost: 0, nex: 15, desc: "Conjura rituais sem componentes tradicionais." },
    { name: "Fluxo de Poder", source: "Classe", peCost: 2, nex: 25, desc: "Mantém efeito sustentado com desconto." },
    { name: "Tatuagem Ritualística", source: "Classe", peCost: 2, nex: 25, desc: "Marca ritual permanente no corpo para bônus." },
    { name: "Afinidade Paranormal", source: "Classe", peCost: 3, nex: 40, desc: "Potencializa rituais do elemento." },
    { name: "Mestre do Ritual", source: "Classe", peCost: 3, nex: 40, desc: "Reduz custo de PE de rituais conhecidos." }
  ],
  Mundano: [
    { name: "Sobrevivente", source: "Classe", peCost: 0, nex: 5, desc: "Instinto de preservação em cena." },
    { name: "Instinto de Fuga", source: "Classe", peCost: 1, nex: 10, desc: "Aumenta deslocamento em cenas de perseguição." }
  ]
};

export const PARANORMAL_POWERS = [
  // Sangue
  { name: "Sangue de Ferro", source: "Sangue", peCost: 0, nex: 5, desc: "+2 PV por NEX e bônus em testes de Intimidação." },
  { name: "Sangue Vivo", source: "Sangue", peCost: 2, nex: 15, desc: "Recupera PV ao sofrer dano crítico ou sangramento." },
  { name: "Afortunado", source: "Sangue", peCost: 2, nex: 15, desc: "Refaz teste falho pagando PE." },
  { name: "Sangue Fervente", source: "Sangue", peCost: 2, nex: 25, desc: "Aumenta velocidade e dano corpo a corpo." },
  { name: "Sangue de Aço", source: "Sangue", peCost: 3, nex: 40, desc: "Concede resistência a dano balístico e corte." },
  // Morte
  { name: "Potencial Aprimorado", source: "Morte", peCost: 0, nex: 5, desc: "+1 PE por NEX de treinamento." },
  { name: "Surto Temporal", source: "Morte", peCost: 3, nex: 15, desc: "Realiza ação padrão extra em um turno." },
  { name: "Potencial Recompensa", source: "Morte", peCost: 0, nex: 15, desc: "Ganha recurso temporário em cenas críticas." },
  { name: "Encarar a Morte", source: "Morte", peCost: 2, nex: 25, desc: "Adia efeitos letais ou de inconsciência." },
  { name: "Lâmina da Morte", source: "Morte", peCost: 3, nex: 40, desc: "Acrescenta dano de Morte a ataques críticos." },
  // Conhecimento
  { name: "Visão do Oculto", source: "Conhecimento", peCost: 0, nex: 5, desc: "Percepção aguçada contra manifestações ocultas." },
  { name: "Premonição", source: "Conhecimento", peCost: 2, nex: 15, desc: "Concede bônus em Defesa ou resistência contra emboscadas." },
  { name: "Expandir Conhecimento", source: "Conhecimento", peCost: 2, nex: 25, desc: "Aprende poder de outra classe ou perícia." },
  { name: "Verdade Absoluta", source: "Conhecimento", peCost: 3, nex: 40, desc: "Detecta mentiras e ilusões sem teste." },
  // Energia
  { name: "A resistência do Caos", source: "Energia", peCost: 0, nex: 5, desc: "Bônus contra efeitos elétricos e anomalias." },
  { name: "Golpe de Sorte", source: "Energia", peCost: 2, nex: 15, desc: "Reduz margem de ameaça de ataques em -1." },
  { name: "Causalidade Fortuita", source: "Energia", peCost: 2, nex: 25, desc: "Evita falhas críticas em testes decisivos." },
  { name: "Carga de Energia", source: "Energia", peCost: 2, nex: 40, desc: "Adiciona dano elétrico extra." },
  // Medo
  { name: "Sensitivo", source: "Medo", peCost: 1, nex: 15, desc: "Pressente perigos paranormais antes do contato." },
  { name: "Conhecimento Proibido", source: "Medo", peCost: 3, nex: 40, desc: "Acessa segredos de rituais com custo de Sanidade." }
];

export const ITEMS_BY_CATEGORY = {
  Operacionais: [
    { name: "Kit de Perícia", cat: "I", spaces: 1, desc: "Bônus em testes de investigação e ciências." },
    { name: "Lanterna Tática", cat: "I", spaces: 1, desc: "Ilumina área escura sem ocupar 2 mãos." },
    { name: "Corda (15m)", cat: "I", spaces: 1, desc: "Escalada, amarração e resgate." },
    { name: "Algemas", cat: "0", spaces: 1, desc: "Contenção de alvos capturados." },
    { name: "Arpéu", cat: "I", spaces: 1, desc: "Fixação de cordas em alturas ou vãos." },
    { name: "Bandoleira", cat: "I", spaces: 1, desc: "Facilita saque rápido de armas e itens." },
    { name: "Binóculos", cat: "0", spaces: 1, desc: "Observação de longa distância." },
    { name: "Câmera Fotográfica", cat: "0", spaces: 1, desc: "Registro de cenas, vestígios e anomalias." },
    { name: "Cicatrizante / Kit Médico", cat: "I", spaces: 1, desc: "Estabilização e primeiros socorros." },
    { name: "Pé de Cabra", cat: "0", spaces: 1, desc: "Arrombamento de portas, caixas e passagens." },
    { name: "Rádio Comunicador", cat: "0", spaces: 1, desc: "Comunicação tática entre agentes." },
    { name: "Smartphone / Tablet Tático", cat: "0", spaces: 1, desc: "Acesso a dados, mapas e ferramentas digitais." },
    { name: "Tranca / Cadeado Reforçado", cat: "0", spaces: 1, desc: "Segurança de portas e cofres." },
    { name: "Utensílio de Investigação", cat: "I", spaces: 1, desc: "Coleta de digitais, amostras e resíduos." }
  ],
  Proteções: [
    { name: "Colete Leve", cat: "I", spaces: 2, desc: "+2 de Defesa." },
    { name: "Proteção Pesada", cat: "II", spaces: 5, desc: "+5 de Defesa e RD conforme regra." },
    { name: "Escudo Tático", cat: "I", spaces: 2, desc: "+2 de Defesa e cobertura em linha de frente." },
    { name: "Capacete Balístico", cat: "I", spaces: 1, desc: "Proteção adicional contra impactos e estilhaços." },
    { name: "Traje de Proteção Química/NRBQ", cat: "II", spaces: 3, desc: "Resistência a gases, toxinas e contaminação." }
  ],
  Explosivos: [
    { name: "Granada de Atordoamento", cat: "I", spaces: 1, desc: "Aplica condição em área." },
    { name: "Granada de Fragmentação", cat: "I", spaces: 1, desc: "Dano explosivo em área (6d6)." },
    { name: "Granada de Fumaça", cat: "0", spaces: 1, desc: "Cria cortina de fumaça para ocultação." },
    { name: "Granada Incendiária", cat: "I", spaces: 1, desc: "Incendeia área e causa dano de fogo." },
    { name: "C4 / Carga Explosiva", cat: "II", spaces: 1, desc: "Alto dano estrutural e em área." },
    { name: "Mina Terrestre / Claymore", cat: "II", spaces: 2, desc: "Detonação direcionada por proximidade ou comando." }
  ],
  Paranormais: [
    { name: "Amuleto Sagrado", cat: "I", spaces: 1, desc: "Foco ou bônus em resistência/ocultismo." },
    { name: "Componente Ritualístico", cat: "0", spaces: 1, desc: "Necessário para conjurar rituais." },
    { name: "Catalisador Paranormal", cat: "II", spaces: 1, desc: "Potencializa DT ou efeito de ritual." },
    { name: "Selos de Sangue / Morte", cat: "II", spaces: 1, desc: "Armazena ritual de uso único." },
    { name: "Relíquia / Artefato Contido", cat: "III", spaces: 1, desc: "Item anômalo sob protocolo da Ordem." },
    { name: "Frasco de Sangue Coletado", cat: "I", spaces: 1, desc: "Amostra biológica para análise ou ritual." }
  ]
};
```[cite: 11]

Se quiser que eu também cole aqui o código completo de algum outro arquivo específico (`js/app.js`, `js/origin-engine.js`, `js/firebase.js` ou `index.html`), é só pedir qual deles.
