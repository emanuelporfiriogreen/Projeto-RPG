O.R.D.E.M. // Terminal de Operações (v0.8)
Terminal web modular para mesas de Ordem Paranormal RPG, hospedado no GitHub Pages com sincronização em tempo real via Firebase Cloud Firestore (módulos ES).

Recursos Principais
Salas e papéis: criação e entrada em mesas protegidas por senha, com modos Mestre (GM) e Jogador e log de rolagens sincronizado.

Cálculo automático de NEX e Origem: progressão de PV, PE, SAN e PE/turno por classe e atributos (VIG/PRE), respeitando edições manuais (manualVitals), além de caixa condicional de escolha de perícias quando a origem possui opções.

Arsenal e rolagem integrada: catálogo de armas, botão Acerto direto em cada card de arma (entre o multiplicador de crítico e a margem de ameaça) com detecção automática de Luta ou Pontaria, e cálculo automático de dano.

Rituais e interface: biblioteca colapsável de rituais por círculo, campos de descrição com fundo escuro em textarea e backup/restauração em .JSON.

Estrutura do Repositório
index.html

README.md

css/styles.css

js/app.js

js/data.js

js/dice-engine.js

js/firebase.js

js/origin-engine.js

Execução e Deploy
Sirva os arquivos por HTTP/HTTPS (ex.: servidor local ou GitHub Pages) para que os módulos ES (<script type="module">) carreguem corretamente; após o commit, force atualização com Ctrl + F5.

Segurança: evite expor chaves sensíveis diretamente em arquivos públicos do repositório; rotacione credenciais se houver alerta de exposição no Firebase.

Créditos
Criador: Emanuel Porfirio

Versão: 0.8
