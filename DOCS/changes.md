# Dokumentace změn — generátor stránek

Tento soubor popisuje, co jsem v repozitáři přidal a jak spustit generování stránek.

Datum: 2026-01-07

Co bylo přidáno
- `package.json` — skript `npm run generate` a závislost `@octokit/rest`.
- `src/generate.js` — Node.js skript, který:
  - stáhne všechny veřejné repozitáře organizace `4me280-25zs`,
  - vynechá samotné webové repo, archivované repozitáře a repozitáře bez `README.md`,
  - pro každý projekt získá název, popis, homepage (pokud existuje) a odkaz na repozitář,
  - vygeneruje čistý HTML soubor `dist/index.html` (bez klientského JavaScriptu).
- `.github/workflows/generate-and-deploy.yml` — GitHub Actions workflow (spuštění přes `workflow_dispatch` a denní cron), který instaluje závislosti, spustí generátor, commitne změny a nasadí `dist` na GitHub Pages pomocí `peaceiris/actions-gh-pages`.

Jak spustit lokálně
1. Nainstalujte Node.js (verze 18+ doporučena).
2. V repozitáři spusťte:

```powershell
cd "c:\Users\Martin\Downloads\4ME280 25ZS\4me280-25zs.github.io"
npm ci
npm run generate
```

Poznámky
- Skript se pokouší volat GitHub REST API. Pro vyšší limity a v CI workflow je použito `GITHUB_TOKEN`.
- Pokud se v prostředí spouštění nenachází Node.js (nebo dojde k API chybě), skript ukončí s chybou a vypíše popis problému.

Další kroky (doporučeno)
- Zkontrolovat a příp. upravit oprávnění GitHub Pages v nastavení repozitáře (publish branch = `gh-pages` nebo GitHub Pages podle akce `peaceiris`).
- Přidat `.gitignore` pokud není (doporučeno ignorovat `node_modules` a `dist` pokud nechcete committovat generovaný výstup). V současném workflow však `dist` commitujeme a nasazujeme.

Kontakt
- Pokud chcete změnit vzhled výstupu nebo přidat další metadata (např. student jméno), upravte `src/generate.js`.
