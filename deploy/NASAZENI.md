# Nasazení webu SELLI na vlastní server

Web běží na malém virtuálním serveru (VPS) v EU ve dvou kontejnerech:

```
návštěvník ──https──▶ Caddy (certifikát Let's Encrypt, přesměrování selli.cz → www)
                         │
                         ▼
                      web (Node, Nuxt) ──▶ data/selli.sqlite  (+ data/zalohy/)
                         │
                         └──▶ SMTP Google Workspace (potvrzení rezervací, upozornění)
```

Celý stav webu je v jednom souboru `data/selli.sqlite`. Zálohovat stačí ten a soubor `.env`.

---

## 1. Server

Doporučení: **Hetzner Cloud CX22** (2 vCPU, 4 GB RAM, 40 GB, cca 4–5 € měsíčně), lokalita **Falkenstein nebo Norimberk** (Německo, EU – osobní údaje zůstávají v EU).

1. Účet na [hetzner.com/cloud](https://www.hetzner.com/cloud) (fakturovat na SELLI s.r.o.).
2. V konzoli Hetzner přijmout **smlouvu o zpracování osobních údajů** (Data Processing Agreement / AVV) – vyžaduje GDPR, protože na serveru budou údaje zákazníků.
3. Nový server: Ubuntu 24.04, typ CX22, přidat svůj **SSH klíč** (bez hesla pro root), zapnout **Backups** (+20 % ceny, denní snímek celého serveru – druhá vrstva záloh).
4. Poznamenat si IPv4 adresu serveru (dále `IP_SERVERU`).

### Základní zabezpečení

Přihlásit se `ssh root@IP_SERVERU` a:

```bash
apt update && apt upgrade -y
apt install -y ufw unattended-upgrades git
# automatické bezpečnostní aktualizace systému
dpkg-reconfigure -plow unattended-upgrades

# firewall: jen SSH a web
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw enable

# přihlášení přes SSH jen klíčem
sed -i 's/^#\?PasswordAuthentication .*/PasswordAuthentication no/' /etc/ssh/sshd_config
systemctl reload ssh

# Docker
curl -fsSL https://get.docker.com | sh
```

> Docker si porty 80/443 otevírá sám i mimo ufw. Proto má kontejner `web` port 3000 jen uvnitř Dockeru (`expose`, ne `ports`) – zvenku je dostupný pouze Caddy.

---

## 2. Instalace webu

```bash
mkdir -p /opt/selli && cd /opt/selli
git clone <adresa-repozitáře> .
```

U soukromého repozitáře na GitHubu: na serveru `ssh-keygen -t ed25519`, veřejný klíč (`~/.ssh/id_ed25519.pub`) vložit do repozitáře jako **Deploy key** (jen čtení) a klonovat přes `git@github.com:…`.

### Nastavení

```bash
cp .env.example .env
nano .env
```

| Proměnná | Hodnota |
| --- | --- |
| `NUXT_SESSION_PASSWORD` | výstup `openssl rand -hex 32` (uložit i do správce hesel) |
| `NUXT_PUBLIC_SITE_URL` | `https://www.selli.cz` |
| `NUXT_PUBLIC_COOKIE_CONSENT` | `true`, nebo `false`, pokud web nebude mít analytiku |
| `NUXT_MAIL_HOST` | `smtp.gmail.com` (viz kapitola 4) |
| `NUXT_MAIL_PORT` / `NUXT_MAIL_SECURE` | `587` / `false` |
| `NUXT_MAIL_USER` | `firma@selli.cz` |
| `NUXT_MAIL_PASS` | heslo aplikace z Google účtu (ne běžné heslo) |
| `NUXT_MAIL_FROM` | `"SELLI s.r.o. <firma@selli.cz>"` |
| `NUXT_MAIL_NOTIFY` | kam chodí upozornění na rezervace a poptávky |
| `SITE_DOMAIN` / `REDIRECT_DOMAIN` | `www.selli.cz` / `selli.cz` |
| `ACME_EMAIL` | e-mail pro upozornění od Let's Encrypt |

`NUXT_DB_PATH` neměnit – v Dockeru se nastaví sám.

```bash
chmod 600 .env
mkdir -p data && chown 1000:1000 data   # 1000 = uživatel node v kontejneru
docker compose up -d --build
docker compose logs -f web               # čekat na „[konfigurace] OK“ a „Listening on“
```

Pokud log hlásí `[konfigurace] CHYBA`, opravit `.env` a `docker compose up -d`.

### První účet do administrace

```bash
docker compose exec web node scripts/spravce.mjs pridat illes@selli.cz "Ernest Illés"
```

Skript se zeptá na heslo (min. 12 znaků). Další příkazy: `seznam`, `smazat <e-mail>`; `pridat` u existujícího účtu změní heslo.

---

## 3. Vyzkoušení před přepnutím domény

Certifikát HTTPS jde vystavit, až když doména ukazuje na server. Aby se nový web dal vyzkoušet bez odstávky starého:

1. V DNS přidat dočasný záznam `nova.selli.cz  A  IP_SERVERU`.
2. V `.env` dočasně `SITE_DOMAIN=nova.selli.cz`, `NUXT_PUBLIC_SITE_URL=https://nova.selli.cz`, `docker compose up -d`.
3. Na `https://nova.selli.cz` projít: rezervaci (a že přijde potvrzovací e-mail), kontaktní formulář, přihlášení do administrace, export CSV, cookie lištu.
4. Testovací rezervace v administraci smazat (nebo celou `data/selli.sqlite` před ostrým spuštěním smazat – vytvoří se znovu prázdná, pak znovu založit účet).

Proměnné pak vrátit na `www.selli.cz`.

---

## 4. E-maily (Google Workspace)

E-mail domény selli.cz běží u **Googlu** (záznamy MX, SPF i DKIM už jsou nastavené), takže web posílá přes SMTP Googlu a zprávy nepadají do spamu.

1. Účet `firma@selli.cz` musí mít zapnuté **dvoufázové ověření**.
2. [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) → vytvořit heslo aplikace „Web selli.cz“ → vložit do `NUXT_MAIL_PASS`.
3. Limit Googlu je cca 2 000 zpráv denně, pro web víc než dost.

Pokud správce Google Workspace hesla aplikací zakázal, alternativou je SMTP relay (`smtp-relay.gmail.com`, povolené podle IP serveru) – nastavuje se v administraci Google Workspace.

---

## 5. Přepnutí domény z Webnode

Doména **selli.cz je registrovaná a její DNS spravuje Webnode** (registrátor Media4web, servery `ns1/ns2.register.it`). Web a e-mail jsou ale oddělené – e-mail je u Googlu a přepnutím webu se **nesmí změnit MX, SPF, DKIM ani DMARC**.

### Současné DNS záznamy (stav 4. 12. 2026)

| Záznam | Typ | Hodnota | Po přepnutí |
| --- | --- | --- | --- |
| `selli.cz` | A | 3.73.27.108, 3.125.172.46 (Webnode) | **změnit na `IP_SERVERU`** (jen jeden záznam) |
| `www.selli.cz` | CNAME | selli.webnode.cz | **změnit na `A IP_SERVERU`** (nebo CNAME na selli.cz) |
| `selli.cz` | MX | 1 aspmx.l.google.com, 5 alt1/alt2.aspmx.l.google.com, 10 alt3/alt4.aspmx.l.google.com | ponechat |
| `selli.cz` | TXT | `v=spf1 include:_spf.google.com ~all` | ponechat |
| `selli.cz` | TXT | `google-site-verification=…` | ponechat |
| `google._domainkey.selli.cz` | TXT | DKIM klíč Googlu | ponechat |
| `_dmarc.selli.cz` | CNAME → Webnode | `v=DMARC1; p=none;` | ponechat; při odchodu od Webnode nahradit vlastním TXT |

Před změnou si záznamy zkontrolujte znovu (`dig selli.cz MX`, `dig selli.cz TXT` …) a celý seznam si uložte.

### Varianta A – doména zůstane u Webnode (rychlejší)

V administraci Webnode → Domény → selli.cz → **DNS záznamy** upravit jen A pro `selli.cz` a záznam pro `www`. Webnode předplatné webu pak jde ukončit, **doménu ale nechat prodlužovat** (expirace 24. 1. 2028).

### Varianta B – převod domény k českému registrátorovi (doporučeno dlouhodobě)

Např. Wedos, Forpsi, Active24 nebo Subreg – správa DNS bez vazby na Webnode.

1. U nového registrátora nejdřív **ručně založit všechny záznamy z tabulky** (s novými A/www a s `_dmarc` jako TXT `v=DMARC1; p=none;`).
2. Od Webnode získat **AUTH-ID** (heslo pro převod) a zadat ho novému registrátorovi.
3. Po převodu zkontrolovat, že funguje web i e-mail (poslat a přijmout zprávu).
4. Webnode zrušit **až po dokončeném převodu**.

### Postup přepnutí

1. Den předem snížit TTL u záznamů `selli.cz` a `www` na 300 s (pokud to správa DNS umožňuje).
2. Změnit záznamy A/www na `IP_SERVERU`.
3. Za pár minut až hodin začne doména ukazovat na nový server, Caddy si sám vystaví certifikát (`docker compose logs caddy`).
4. Ověřit: `https://www.selli.cz`, `https://selli.cz` (přesměruje na www), staré adresy (`/kurzy-ucto`, `/webinar`, `/firemni-vzdelavani` …) přesměrují na nové stránky, e-mail chodí.
5. V Google Search Console odeslat `https://www.selli.cz/sitemap.xml`.

---

## 6. Zálohy

Tři vrstvy:

1. **Denní záloha databáze na serveru** – `scripts/zaloha.mjs` (konzistentní kopie i za běhu, ověří integritu, maže zálohy starší 30 dní):

   ```bash
   crontab -e
   # každý den ve 3:15
   15 3 * * * cd /opt/selli && docker compose exec -T web node scripts/zaloha.mjs >> /var/log/selli-zaloha.log 2>&1
   ```

   Zálohy jsou v `/opt/selli/data/zalohy/`.

2. **Kopie mimo server** – záloha na stejném serveru nepomůže, když server zmizí. Nejjednodušší je Hetzner **Storage Box** (BX11, cca 4 €/měs., 1 TB) a rsync přes SSH:

   ```bash
   # 3:45, po vytvoření zálohy
   45 3 * * * rsync -a --delete -e "ssh -p 23" /opt/selli/data/zalohy/ uXXXXX@uXXXXX.your-storagebox.de:selli-zalohy/
   ```

   (SSH klíč serveru přidat do Storage Boxu podle návodu Hetzneru.)

3. **Snímky serveru** Hetzner Backups (zapnuté v kroku 1) – obnova celého serveru jedním kliknutím.

Soubor `.env` (hlavně `NUXT_SESSION_PASSWORD` a heslo k e-mailu) uložte do správce hesel firmy.

### Obnova ze zálohy

```bash
cd /opt/selli
docker compose stop web
cp data/selli.sqlite data/selli-pred-obnovou.sqlite
cp data/zalohy/selli-2027-01-13-03-15.sqlite data/selli.sqlite
rm -f data/selli.sqlite-wal data/selli.sqlite-shm
chown 1000:1000 data/selli.sqlite
docker compose start web
```

Obnovu si jednou nanečisto vyzkoušejte (ideálně na serveru pro `nova.selli.cz`), ať je postup ověřený dřív, než bude potřeba.

---

## 7. Provoz

| Úkol | Příkaz |
| --- | --- |
| Nová verze webu | `cd /opt/selli && docker compose exec -T web node scripts/zaloha.mjs && git pull && docker compose up -d --build` |
| Logy webu | `docker compose logs -f --tail=100 web` |
| Stav kontejnerů | `docker compose ps` (web má být `healthy`) |
| Restart | `docker compose restart web` |
| Úklid starých images | `docker image prune -f` |

Migrace databáze proběhnou při startu nové verze samy (`server/database/migrations.ts`).

**Hlídání dostupnosti:** zdarma např. UptimeRobot nebo Better Stack – kontrolovat `https://www.selli.cz/api/health` každých 5 minut, upozornění na e-mail.

---

## 8. Kontrolní seznam před spuštěním

- [ ] Finální texty: Ochrana osobních údajů, Obchodní a storno podmínky, Zásady cookies (odstranit `[DOPLNIT]` a `LegalDraftNotice`)
- [ ] V Ochraně osobních údajů uvést zpracovatele: Hetzner Online GmbH (hosting, Německo) a Google (e-mail)
- [ ] Ceny akcí vyplněné v administraci
- [ ] Smlouva o zpracování (DPA) přijatá u Hetzneru; u Google Workspace je součástí podmínek
- [ ] Rozhodnutí o analytice → `NUXT_PUBLIC_COOKIE_CONSENT`
- [ ] Účty do administrace pro oba správce, vývojový účet neexistuje (`spravce.mjs seznam`)
- [ ] Testovací rezervace na `nova.selli.cz` prošla včetně e-mailu
- [ ] Denní záloha běží (`/var/log/selli-zaloha.log`) a kopíruje se mimo server
- [ ] Hlídání dostupnosti nastavené
- [ ] Po přepnutí DNS: web, přesměrování starých adres a e-mail fungují
