# idi-vun

**idi-vun** je projekt spletne platforme za odkrivanje in spremljanje dogodkov po Sloveniji.

**Avtorji:** Filip Gračner, Jakob Rozman, Jakob Žagar, Tjaš Žerovnik, David Motoh, Urh Jelen

## Trenutno stanje

Projekt ima pripravljeno osnovno razvojno okolje:

- Frontend: React 19, TypeScript, Vite 8 in Tailwind CSS 4; stran za prijavo in registracijo.
- Backend: Node.js, TypeScript in Express 5; registracija, prijava, vloge uporabnikov, pregled, urejanje in brisanje profila, iskanje uporabnikov, interesi in podobni uporabniki, seznam kategorij, dogodki za zemljevid ter pregled, filtriranje, ustvarjanje, urejanje in brisanje dogodkov, udeležba na dogodkih, ocene dogodkov ter nalaganje, pregled, ocenjevanje, komentiranje in brisanje fotografij. Naložene slike se shranjujejo v `backend/uploads/`. Endpointi so opisani v `backend/openapi.yaml`.
- Podatkovna baza: PostgreSQL s Prisma shemo in migracijami.
- npm workspaces s skupnim korenskim `package-lock.json`.
- Preverjanje tipov, ESLint in produkcijska gradnja za obe aplikaciji.

Paket `shared` vsebuje sheme Zod, s katerimi frontend in backend preverjata podatke po istih pravilih. GitHub Actions preveri spremembe in po uspešnem CI na veji `main` objavi slike frontenda, backenda in migracij v GitHub Container Registry (GHCR).

## Načrtovane funkcionalnosti

- Iskanje dogodkov in filtriranje po kraju, datumu ter kategoriji.
- Uporabniški profili in prijava udeležbe na dogodkih.
- Deljenje, komentiranje in ocenjevanje fotografij.
- Ocene in recenzije dogodkov.
- Personalizirana priporočila dogodkov.

## Struktura

```text
idi-vun/
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── shared/
│   ├── src/
│   └── package.json
├── .github/workflows/
├── compose.yaml
├── .env.example
├── package.json
└── package-lock.json
```

## Lokalni zagon

Potrebuješ Node.js 24 ali novejši in npm. Za lokalno bazo potrebuješ še Docker s Compose. Vse ukaze izvajaj iz korena repozitorija.

```bash
git clone https://github.com/jakobzagar/idi-vun.git
cd idi-vun
npm ci
npm run env:setup
```

Skripta `npm run env:setup` pripravi manjkajoče datoteke `.env`, `frontend/.env` in `backend/.env`. Za novo bazo ustvari naključno geslo, za backend pa dve različni skrivnosti JWT. Obstoječe datoteke ohrani. Manjkajoče vrednosti v njih dopolni po vzorcih `.env.example`.

### Celotno razvojno okolje z Docker Compose

Pred prehodom na Compose ustavi stare samostojne kontejnerje, če tečejo na istih vratih (na primer `docker stop idi-vun-api idi-vun-postgres`). Obstoječi nosilec `idi-vun-postgres-data` ohrani. V korenski `.env` uporabi obstoječe ime baze, uporabnika in geslo. PostgreSQL nastavitve za inicializacijo uporabi samo ob prvem zagonu s praznim nosilcem.

Po pripravi datotek `.env` zaženi vse storitve iz korena projekta.

```bash
docker compose up --build
```

Ko je PostgreSQL pripravljen, se izvedejo migracije. Izhodna koda 0 za `migrations` pomeni uspeh. Nato se zažene backend in po uspešnem preverjanju API-ja še frontend.

- [Frontend](http://localhost:5173) uporablja Vite, ki zahteve [za API](http://localhost:5173/api/health) posreduje na `backend:3000` po omrežju `web`.
- [Backend](http://localhost:3000/api/docs/) in migracije dostopajo do PostgreSQL na `database:5432` po omrežju `data`.
- Vrata so objavljena samo na lokalnem računalniku. Spremembe v `frontend/src` in `backend/src` se osvežijo samodejno. Po spremembah skupnih shem, Prisma sheme ali odvisnosti izvedi `docker compose down` in ponovno zgradi slike.

V drugem terminalu preveri stanje in nato ustavi okolje.

```bash
docker compose ps -a
docker compose down
```

Podatki baze in naložene slike ostanejo na nosilcih. Možnost `down -v` izbriše tudi te podatke. Obstoječe datoteke iz samostojnega kontejnerja se v novi nosilec `uploads` ne prenesejo samodejno.

### Samo PostgreSQL v Dockerju

Če frontend in backend zaganjaš z npm na gostitelju, namesto celotnega okolja zaženi samo bazo in migracije.

```bash
docker compose up -d --wait database
docker compose run --rm --build migrations
npx prisma generate --config prisma7.config.ts --generator client
```

Compose prenese uradno sliko `postgres:17-alpine` in počaka na pripravljenost baze. Z `docker compose ps` preveri stanje `healthy`. Z `docker compose down` ustaviš storitev in ohraniš podatke. Možnost `-v` izbriše tudi nosilec s podatki.

Prisma CLI uporablja `DATABASE_URL` iz korenske `.env`. Lokalni backend uporablja isti naslov v `backend/.env`. Če backend teče v samostojnem kontejnerju na Docker Desktop, v njegovi povezavi zamenjaj `127.0.0.1` s `host.docker.internal`. Ob spremembi vrat ali prijavnih podatkov uskladi oba naslova.

### Migracije Prisma

Storitev `migrations` uporabi shemo in migracije iz mape `prisma/`. Znotraj omrežja Compose se poveže z bazo na `database:5432`. Po spremembi migracij ponovi ukaz `docker compose run --rm --build migrations`. Prisma izvede samo še neizvedene migracije in ob uspehu vrne izhodno kodo 0.

Za zagon razvojnega backenda skupaj z bazo in migracijami uporabi naslednji ukaz. Vrata 3000 morajo biti prosta.

```bash
docker compose up --build backend
```

Compose počaka na pripravljenost baze in uspešen zaključek migracij. Če migracija odpove, se novi backend ne zažene. Napako preveri z `docker compose logs migrations`. Za ustavitev vseh treh storitev uporabi `docker compose down`.

Sliko za migracije lahko uporabiš tudi samostojno. V lupini nastavi `DATABASE_URL` na povezavo, ki je dosegljiva iz kontejnerja.

```bash
docker build -f prisma/Dockerfile -t idi-vun-migrations:local .
docker run --rm -e DATABASE_URL idi-vun-migrations:local
```

### Zagon aplikacij z npm

Obe aplikaciji lahko zaženeš skupaj z `npm run dev:all`; `Ctrl+C` ustavi oba strežnika.

Za ločen zagon v prvem terminalu zaženi frontend:

```bash
npm run dev
```

V drugem terminalu zaženi backend:

```bash
npm run dev:backend
```

Frontend je privzeto na `http://localhost:5173`, backend pa na `http://localhost:3000`. Delovanje API-ja preveri na `http://localhost:3000/api/health`.

## Okoljske spremenljivke

| Datoteka | Spremenljivka | Privzeta vrednost | Namen |
| --- | --- | --- | --- |
| `.env` | `POSTGRES_DB`, `POSTGRES_USER` | `idi_vun` | Ime razvojne baze in uporabnika. |
| `.env` | `POSTGRES_PASSWORD` | – | Geslo za inicializacijo baze. |
| `.env` | `FRONTEND_PORT`, `BACKEND_PORT` | `5173`, `3000` | Lokalna vrata aplikacij v Compose. |
| `.env` | `POSTGRES_PORT` | `55432` | Vrata na gostitelju, dostopna le prek `127.0.0.1`. |
| `.env` | `POSTGRES_VOLUME` | `idi-vun-postgres-data` | Ime nosilca za podatke PostgreSQL. |
| `.env`, `backend/.env` | `DATABASE_URL` | – | Povezava Prisma v obliki `postgresql://uporabnik:geslo@127.0.0.1:55432/idi_vun`. |
| `frontend/.env` | `VITE_API_BASE_URL` | `/api` | Osnova za klice API-ja. Compose uporablja pot `/api`. |
| `backend/.env` | `PORT` | `3000` | Vrata API-strežnika. |
| `backend/.env` | `FRONTEND_URL` | `http://localhost:5173` | Naslov frontenda za CORS. Če ni lokalen, se piškotek pošilja samo prek HTTPS. |
| `backend/.env` | `TRUST_PROXY_HOPS` | `0` | Število posrednikov (npr. nginx) pred backendom; potrebno za pravilno omejevanje poskusov po IP. |
| `backend/.env` | `JWT_ACCESS_SECRET` | – | Skrivnost za podpisovanje access tokenov (obvezna). |
| `backend/.env` | `JWT_REFRESH_SECRET` | – | Skrivnost za podpisovanje refresh tokenov (obvezna). |

Pri zagonu z npm Vite preusmerja zahteve `/api` na `http://localhost:3000`. Ob spremembi vrat backenda posodobi proxy v `frontend/vite.config.ts`. Za produkcijo je treba usmerjanje API-ja nastaviti ločeno.

Git ignorira datoteke `.env` in sledi vzorcem `.env.example`. Spremenljivke `VITE_` so javne v brskalniku. Po spremembi okolja ponovno zaženi ustrezni razvojni strežnik.

## Ukazi

| Ukaz | Namen |
| --- | --- |
| `npm run dev:all` | Hkrati zažene frontend in backend; ob koncu enega ustavi oba. |
| `npm run env:setup` | Ustvari manjkajoče datoteke `.env` iz vzorcev in ohrani obstoječe. |
| `npm run dev` | Zažene razvojni strežnik frontenda. |
| `npm run dev:frontend` | Enakovreden ukaz za zagon frontenda. |
| `npm run dev:backend` | Zažene backend s samodejnim ponovnim zagonom ob spremembah. |
| `npm run typecheck` | Zgradi `shared` in preveri TypeScript tipe v vseh paketih. |
| `npm run check` | Izvede lint in preverjanje tipov. |
| `npm run lint:fix` | Samodejno popravi težave, ki jih ESLint zna odpraviti. |
| `npm run lint` | Preveri vse pakete z ESLint. |
| `npm run build` | Preveri tipe in zgradi vse pakete v njihove mape `dist/`. |
| `npm run build:shared` | Zgradi samo `shared`; zaženi ga po spremembi shem med razvojem. |
| `npm run build:frontend` | Preveri tipe in zgradi samo frontend. |
| `npm run build:backend` | Preveri tipe in zgradi samo backend. |
| `npm run clean` | Odstrani mape `dist/` v vseh paketih. |
| `npm run rebuild` | Počisti rezultate gradnje in ponovno zgradi vse pakete. |
| `npm run preview` | Lokalno prikaže predhodno zgrajeni frontend. |
| `npm start` | Zažene predhodno zgrajeni backend. |

Za gradnjo posamezne aplikacije uporabi `npm run build:frontend` ali `npm run build:backend`, ki prej zgradita tudi `shared`. Pred neposrednimi ukazi, npr. `npm run typecheck --workspace=frontend`, po svežem `npm ci` ali `npm run clean` najprej zaženi `npm run build:shared`. Odvisnosti dodajaj ciljnemu paketu z `npm install <paket> --workspace=backend` oziroma `--workspace=frontend`.

## Neprekinjena integracija (CI)

[CI](.github/workflows/ci.yml) ob pull requestu v `main` in pushu na `main` vzporedno zažene dve opravili.

- **Code checks and build** z ukazom `npm run ci:quality` namesti odvisnosti, preveri shemo Prisma, ustvari Prisma Client ter izvede lint, preverjanje tipov in gradnjo.
- **Docker Compose integration tests** preveri konfiguracijo Compose, zgradi produkcijski sliki frontenda in backenda ter sliko za migracije in zažene integracijske teste.

Za lokalno preverjanje z že nameščenimi odvisnostmi uporabi `npm run quality`. Manjkajoče datoteke `.env` se ustvarijo samodejno.

## Neprekinjena dostava (CD)

[CD](.github/workflows/cd.yml) po uspešnem CI za push na `main` prevzame preverjeni commit in zgradi slike frontenda, backenda in migracij Prisma. Če se v celotnem pushu spremenijo samo datoteke `.md`, se preverjanja CI in integracijski testi izvedejo, CD pa preskoči gradnjo in objavo. Pri pull requestih, preklicanem ali neuspešnem CI se objava ne izvede.

Za objavo uporablja samodejni `GITHUB_TOKEN` z dovoljenjema `contents: read` in `packages: write`. Za obstoječe pakete v GHCR mora imeti repozitorij pravico pisanja. Za prenos zasebnih slik se najprej prijavi v GHCR z računom, ki ima pravico branja paketov.

Za prenos vseh treh slik iste različice v lokalni kopiji repozitorija izberi commit z uspešno objavo.

```bash
revision=$(git rev-parse HEAD)
docker pull "ghcr.io/jakobzagar/idi-vun-frontend:$revision"
docker pull "ghcr.io/jakobzagar/idi-vun-backend:$revision"
docker pull "ghcr.io/jakobzagar/idi-vun-migrations:$revision"
```

Po objavi vseh treh oznak s polnim SHA se oznake `latest` posodobijo le, če se vsebina veje `main` od preverjene različice razlikuje kvečjemu v datotekah `.md`. Za ponovni poskus objave ponovno zaženi CI za ustrezni push. CD ne izvaja migracij ali namestitve na strežnik.

## Integracijski testi

V korenu projekta z Node.js 24 in zagnanim Dockerjem s Compose izvedi isti ukaz kot v CI.

```bash
npm run test:integration
```

[Samostojni Compose](compose.test.yaml) za vsak zagon pripravi prazen PostgreSQL v pomnilniku, izvede migracije Prisma in zažene backend ter Nginx. Ko je API dosegljiv prek Nginxa, ločen vsebnik zažene vse datoteke `*.test.mjs` v [tests/integration](tests/integration).

Testi preverijo serviranje frontenda, povezavo API-ja z bazo, registracijo, prijavo, osveževanje seje, odjavo, profile, dogodke, kategorije in uporabniške pravice.

Obe okolji imata ločeni omrežji `web` (frontend in backend) in `data` (backend, migracije in baza). Testni vsebnik je priključen samo na `web`. Razvojno okolje lahko ostane zagnano. Testi ne potrebujejo lokalnih datotek `.env` in ne odpirajo vrat na gostitelju. Ob napaki skripta izpiše dnevnike storitev. Po koncu odstrani testne vsebnike, omrežja in slike, zgrajene za ta zagon.
