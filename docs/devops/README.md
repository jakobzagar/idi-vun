# Razvojno okolje, Docker in GitHub Actions

Ta dokument opisuje prispevke Jakoba Žagarja k razvojnemu okolju in avtomatizaciji projekta Idi vun. Zajema pot od namestitve odvisnosti do objave treh Docker slik za isti commit.

**Stanje ob pripravi dokumentacije.** CI že deluje na veji `main`. CD za [nalogo #89](https://github.com/jakobzagar/idi-vun/issues/89) je pripravljen na veji `feature/github-actions-cd`. Prvo objavo v GitHub Container Registry (GHCR) je treba preveriti po združitvi v `main`.

## Razvojno okolje

[Korenski package.json](../../package.json) povezuje štiri pakete prek npm workspaces. Skupni `package-lock.json` določa različice odvisnosti za lokalno okolje, Docker in CI. Ukaze izvajamo iz korena repozitorija z Node.js 24 in npm.

| Paket | Vloga |
| --- | --- |
| `frontend` | Uporabniški vmesnik v Reactu in TypeScriptu. Vite skrbi za razvojni strežnik in gradnjo. |
| `backend` | API v Expressu in TypeScriptu. Do PostgreSQL dostopa prek Prisma Client. |
| `shared` | Skupne sheme Zod za preverjanje podatkov v obeh aplikacijah. |
| `prisma` | Shema baze, migracije in odvisnosti za njihovo izvajanje. |

Obe aplikaciji uvažata `@idi-vun/shared`, zato njuni gradnji najprej prevedeta skupni paket. Docker za kontekst gradnje uporablja koren repozitorija, da ima dostop do skupnega paketa in zaklenjenih različic odvisnosti. Datoteke `Dockerfile.dockerignore` omejijo vhodne datoteke za posamezno sliko.

[Dependabot](../../.github/dependabot.yml) ob ponedeljkih preverja posodobitve paketov npm in GitHub Actions. Sorodne posodobitve združuje v PR-je, na primer za Prisma, React in razvojna orodja. Za te PR-je veljajo ista preverjanja CI kot za ročne spremembe.

## Lokalni zagon z Docker Compose

Za zagon potrebujemo še Docker s Compose. [Skripta za pripravo okolja](../../scripts/setup_env.mjs) ustvari manjkajoče datoteke `.env`, geslo nove baze in skrivnosti JWT. Obstoječe datoteke ohrani.

```bash
npm ci
npm run env:setup
docker compose up --build -d
docker compose ps -a
curl --fail http://localhost:5173/api/health
```

[Compose](../../compose.yaml) zažene storitve po spodnjem vrstnem redu. Pri privzetih nastavitvah zadnji ukaz preveri pot od razvojnega strežnika prek API-ja do baze.

| Storitev | Pogoj za nadaljevanje | Dostop |
| --- | --- | --- |
| PostgreSQL 17 | `pg_isready` potrdi pripravljenost baze. | Z gostitelja `127.0.0.1:55432`, iz vsebnikov `database:5432`. |
| Migracije | `prisma migrate deploy` se konča s kodo 0. | Enkratno opravilo v omrežju `data`. |
| Backend | Zdravstveni pregled `/api/health` uspe. | [Dokumentacija API](http://localhost:3000/api/docs/) |
| Frontend | Vite posreduje zahteve `/api` na `backend:3000`. | [Aplikacija](http://localhost:5173) |

Backend povezuje omrežji `web` in `data`. Frontend nima neposredne povezave do baze. Spremembe v obeh mapah `src` se osvežijo samodejno. Po spremembi skupnega paketa, sheme Prisma ali odvisnosti ponovno zgradimo slike.

Če se backend ne zažene, najprej pregledamo `docker compose logs database migrations backend`. Stanje `Exited (0)` pri migracijah pomeni uspeh. Okolje ustavimo z `docker compose down`. Baza in naložene slike ostanejo na nosilcih. Možnost `-v` izbriše tudi te podatke.

## Od PR-ja do objave

```mermaid
flowchart TD
    A["PR v main ali push na main"] --> B["Preverjanje kode in gradnja"]
    A --> C["Integracijski testi v Dockerju"]
    B --> D{"Obe preverjanji uspešni?"}
    C --> D
    D -->|Ne| E["Brez objave"]
    D -->|Da| F{"Push na main?"}
    F -->|Ne| E
    F -->|Da| G["Gradnja vseh treh slik"]
    G --> H["Objava oznak s SHA v GHCR"]
    H --> I{"SHA še na vrhu main?"}
    I -->|Da| J["Posodobitev oznak latest"]
    I -->|Ne| K["Ohranitev obstoječih oznak latest"]
```

### Neprekinjena integracija (CI)

[CI](../../.github/workflows/ci.yml) vzporedno izvaja dve opravili. Za ponovitev obeh preverjanj lokalno uporabimo naslednja ukaza.

```bash
npm run ci:quality
npm run test:integration
```

1. **Code checks and build** s čisto namestitvijo odvisnosti pripravi okolje, preveri shemo Prisma, ustvari odjemalca ter izvede ESLint, preverjanje tipov in produkcijsko gradnjo.
2. **Docker Compose integration tests** v [ločenem okolju](../../compose.test.yaml) zažene začasno bazo, migracije in produkcijski aplikaciji. [Testi](../../tests/integration) prek Nginxa preverijo med drugim stran za prijavo, povezavo z bazo, avtentikacijo in uporabniške pravice. [Skripta](../../scripts/test_integration.mjs) po koncu odstrani testno okolje.

### Neprekinjena dostava (CD)

[CD](../../.github/workflows/cd.yml) po zaključku CI preveri rezultat, vrsto dogodka in izvorni repozitorij. Gradnjo dovoli le po uspešnem CI za push na `main`, tudi kadar se spremeni samo dokumentacija. Uporabi `head_sha` preverjenega zagona CI, da med gradnjo ne prevzame poznejših sprememb.

| Slika v GHCR | Vir | Namen |
| --- | --- | --- |
| `ghcr.io/jakobzagar/idi-vun-frontend` | [frontend/Dockerfile](../../frontend/Dockerfile) | Nginx streže statične datoteke in posreduje zahteve na API. |
| `ghcr.io/jakobzagar/idi-vun-backend` | [backend/Dockerfile](../../backend/Dockerfile) | Node.js izvaja prevedeni API s produkcijskimi odvisnostmi. |
| `ghcr.io/jakobzagar/idi-vun-migrations` | [prisma/Dockerfile](../../prisma/Dockerfile) | Ob zagonu uporabi `DATABASE_URL` in izvede čakajoče migracije. |

Za frontend in backend CD izbere stopnjo `production`. Migracijska slika ima eno stopnjo. PostgreSQL uporablja uradno sliko `postgres:17-alpine`. CD ne dostopa do produkcijske baze, ne izvaja migracij in ne namešča aplikacije na strežnik.

Vse tri gradnje se morajo končati pred prvo objavo. Za prijavo v GHCR opravilo uporablja samodejni `GITHUB_TOKEN` z dovoljenjema `contents: read` in `packages: write`. Slike vsebujejo oznaki OCI za izvorni repozitorij in revizijo. CD najprej objavi vse tri slike s polnim SHA commita, nato preveri vrh veje `main` in po potrebi posodobi `latest`.

### Več zaporednih združitev in napake

Če hitro združimo PR-ja A in B, lahko CI za B prekliče še tekoči CI za A. Uspešen CI za B preveri skupno stanje obeh sprememb. Če se je CD za A že začel, lahko objavi slike s SHA različice A. Ko ob preverjanju zazna novejši commit B, preskoči posodobitev `latest`.

Skupina `cd-main` dovoli le eno aktivno objavo naenkrat. Novejši zagon lahko nadomesti čakajočega. Vsak vmesni commit zato nima nujno svojih slik. Preverjanje vrha veje in trije prenosi oznake `latest` so ločeni koraki. Ob napaki med prenosi lahko oznake kažejo na različne različice.

## Preverjanje izdaje

V GitHub Actions odpremo uspešen zagon CD in izberemo polni SHA pripadajočega pusha na `main`. Za zasebne pakete se pred prenosom prijavimo v GHCR z računom, ki ima pravico branja. Spodnji primer uporabimo, ko je lokalni `HEAD` na objavljenem commitu.

```bash
revision=$(git rev-parse HEAD)
for service in frontend backend migrations; do
    image="ghcr.io/jakobzagar/idi-vun-$service:$revision"
    docker pull "$image" || break
    docker image inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}' "$image"
done
```

Vsi trije izpisi morajo ustrezati izbranemu SHA. Za namestitev uporabimo isti SHA vseh treh slik. Če slika manjka, v dnevniku CD preverimo neuspešni korak. Pri zavrnjeni objavi preverimo še pravice repozitorija za pisanje v posamezni paket GHCR. Po odpravi vzroka lahko ponovno zaženemo CI za izvorni push.

## Povezane spremembe

- [Vzpostavitev npm workspaces](https://github.com/jakobzagar/idi-vun/commit/074b67b) in [Dependabot #92](https://github.com/jakobzagar/idi-vun/pull/92)
- [Backend #151](https://github.com/jakobzagar/idi-vun/pull/151), [frontend #152](https://github.com/jakobzagar/idi-vun/pull/152) in [skupni paket #157](https://github.com/jakobzagar/idi-vun/pull/157)
- [Lokalni PostgreSQL #158](https://github.com/jakobzagar/idi-vun/pull/158) in [GitHub Actions CI #162](https://github.com/jakobzagar/idi-vun/pull/162)
