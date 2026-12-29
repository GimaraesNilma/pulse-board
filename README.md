# Pulse Board

Painel analítico modular em JavaScript (ES Modules) para importar ficheiros CSV/JSON, calcular métricas no navegador e persistir datasets localmente com **IndexedDB**.

## Funcionalidades
- Importação de **CSV** (vírgula ou ponto e vírgula, com suporte a aspas) e **JSON**
- Persistência local em **IndexedDB** (`js/db.js`), com opção de limpar dados
- KPIs automáticos: registos, soma total, média, máximo e mínimo
- Distribuição por categoria com percentagem de participação
- Pesquisa textual, filtro por categoria sincronizado na URL (`URLSearchParams`) e ordenação por coluna
- Exportação para **JSON** e **CSV**

## Estrutura
```text
pulse-board/
├── index.html
├── style.css
├── README.md
└── js/
    ├── analytics.js
    ├── db.js
    ├── main.js
    └── ui.js
```

## Publicação
Disponível via GitHub Pages em [https://gimaraesnilma.github.io/pulse-board/](https://gimaraesnilma.github.io/pulse-board/).