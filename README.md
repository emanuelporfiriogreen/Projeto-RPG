# O.R.D.E.M. // Terminal de Operações (v0.8)

Projeto modularizado para rodar no **GitHub Pages** com sincronização em tempo real no **Cloud Firestore**.

## Estrutura de Pastas e Arquivos

- `index.html`: Estrutura semântica das telas (Acesso/Criação de Mesa, Seleção de Papel e Terminal Principal).
- `css/styles.css`: Variáveis de tema escuro, grades responsivas e estilos dos componentes.
- `js/firebase.js`: Inicialização do SDK modular do Firebase e exports do Firestore.
- `js/data.js`: Catálogos de perícias, origens, rituais por círculo (1º ao 4º) e armas.
- `js/origin-engine.js`: Criação padrão de agente e recálculo limpo de bônus/perícias/poderes ao trocar origem ou NEX.
- `js/dice-engine.js`: Rolagens de atributos/perícias (regra de maior/menor dado no d20), fórmulas de dano e margem de ameaça.
- `js/app.js`: Controle de estado da mesa, permissões de Mestre/Jogador, listeners em tempo real e renderização da interface.

## Publicação no GitHub Pages

1. Extraia o conteúdo do `.zip` mantendo a estrutura de pastas (`css/` e `js/`).
2. Envie todos os arquivos para a raiz do repositório no GitHub.
3. Ative o **GitHub Pages** na branch principal (`Settings` > `Pages`).
4. Como `js/app.js` usa `import` nativo de ES Modules, abra sempre via servidor local ou GitHub Pages (não apenas `file://` direto no navegador).
