# SELLI – web selli.cz

Nový web SELLI s.r.o.: veřejná část s kurzy a rezervacemi a jednoduchá administrace.
Zdroj návrhu: [DesignHandoff/](DesignHandoff/).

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
| `app/composables/` | `useCookieConsent`, `useToast`, `useFocusTrap` |
| `app/pages/` | Stránky (souborový routing) |
| `shared/` | Kód sdílený klientem i serverem (údaje o firmě, navigace, typy) |
| `server/` | API, databáze, e-maily |

## Cookies a GDPR

- Volba z cookie lišty se ukládá do nezbytné cookie `selli_consent` na 12 měsíců.
- Volitelné skripty se registrují v `app/plugins/consent-scripts.client.ts` a spustí se až po souhlasu.
- Pokud web zůstane jen u nezbytných cookies, nastavte `NUXT_PUBLIC_COOKIE_CONSENT=false` – lišta zmizí.
