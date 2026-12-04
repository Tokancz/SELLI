# SELLI – web selli.cz

Nový web SELLI s.r.o.: veřejná část s kurzy a rezervacemi a jednoduchá administrace.
Zdroj návrhu: design handoff (návrh na plátně Claude).

## Stack

- **Nuxt 4** (Vue 3, `<script setup lang="ts">`, SSR) – veřejné stránky se renderují na serveru
- **TypeScript** ve strict módu
- **SQLite** přes vestavěný `node:sqlite` (bez nativních závislostí)
- Písma Literata a Source Sans 3 hostovaná lokálně přes `@fontsource` (žádné Google Fonts CDN kvůli GDPR)

## Spuštění

Vyžaduje Node.js 22.21+ (viz `.nvmrc`).

```bash
npm install
cp .env.example .env   # a doplnit hodnoty
npm run dev            # http://localhost:3000
npm run typecheck
```

## Struktura

| Složka | Obsah |
| --- | --- |
| `app/assets/css/tokens.css` | Design tokeny (barvy, písmo, mezery) – v komponentách používat jen je |
| `app/components/` | Sdílené komponenty (hlavička, patička, tlačítka, modal, cookie lišta…) |
| `app/composables/` | `useCookieConsent`, `useToast`, `useFocusTrap`, `useAdmin` |
| `app/pages/` | Stránky (souborový routing) |
| `shared/` | Kód sdílený klientem i serverem (údaje o firmě, navigace, typy) |
| `server/` | API (`api/admin/*` jen pro přihlášené), databáze, e-maily |
| `scripts/` | `spravce.mjs` (účty do administrace), `zaloha.mjs` (záloha databáze) |
| `deploy/` | Caddyfile a návod k nasazení |

## Animace

Pohyb řídí `app/composables/useMotion.ts` přes **anime.js** (načítá se líně, jen když je animace potřeba).
Podle handoffu je jediný samovolný pohyb „zapsání“ obsazených míst v `SeatTally`; ostatní reaguje na akci
uživatele (přeskládání termínů po změně filtru, fajfka po odeslání formuláře). S `prefers-reduced-motion`
je vše hned v konečném stavu a anime.js se vůbec nenačte. Menu, modální okna a toasty používají CSS přechody.

## Nasazení

Produkce běží na VPS v Dockeru (`Dockerfile`, `docker-compose.yml`, Caddy s HTTPS v `deploy/Caddyfile`).
Celý postup včetně přepnutí domény z Webnode a záloh: [deploy/NASAZENI.md](deploy/NASAZENI.md).

```bash
npm run build && node .output/server/index.mjs   # produkční build lokálně
node scripts/zaloha.mjs                          # záloha databáze (VACUUM INTO, kontrola integrity)
```

## Administrace

Na adrese `/admin` (přihlášení `/admin/prihlaseni`). Obsahuje přehled, akce (tabulka a editor),
rezervace (stav, export CSV, smazání osobních údajů), poptávky z formulářů, aktuality a kategorie služeb.

Účty se nezakládají přes web, ale příkazem na serveru:

```bash
node scripts/spravce.mjs pridat jana@selli.cz "Jana Nováková"   # založí účet / změní heslo (zeptá se na heslo)
node scripts/spravce.mjs seznam
node scripts/spravce.mjs smazat jana@selli.cz
```

Ve vývoji (`npm run dev`) se do prázdné databáze automaticky založí účet `spravce@selli.test`
s heslem `selli-vyvoj-heslo`. V produkci tento účet nevzniká.

Zabezpečení: hesla jsou uložená jako scrypt hash, přihlášení je šifrovaná cookie `nuxt-session` (12 hodin),
max. 5 pokusů o přihlášení za 10 minut z jedné IP, všechna `/api/admin/*` ověřují přihlášení na serveru
(`server/middleware/admin.ts`) a zapisující požadavky z cizí domény se odmítnou.

## Cookies a GDPR

- Volba z cookie lišty se ukládá do nezbytné cookie `selli_consent` na 12 měsíců.
- Volitelné skripty se registrují v `app/plugins/consent-scripts.client.ts` a spustí se až po souhlasu.
- Pokud web zůstane jen u nezbytných cookies, nastavte `NUXT_PUBLIC_COOKIE_CONSENT=false` – lišta zmizí.
