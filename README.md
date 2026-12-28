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

Paket `shared` vsebuje sheme Zod, s katerimi frontend in backend preverjata podatke po istih pravilih. Frontend še ne prikazuje dogodkov. Mapa za GitHub Actions je pripravljena, CI workflow še ni dodan.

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
├── package.json
└── package-lock.json
```

## Lokalni zagon

Potrebuješ Node.js 24 ali novejši in npm. Vse ukaze izvajaj iz korena repozitorija.

```bash
git clone https://github.com/jakobzagar/idi-vun.git
cd idi-vun
npm ci
npm run env:setup
```

Ob prvem zagonu ustvari `.env` datoteki iz vzorcev in vanju zapiše naključni JWT skrivnosti; obstoječe lokalne nastavitve ohrani. Če `backend/.env` že imaš, skrivnosti dodaj sam. Vrednost ustvariš z `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`, za vsako skrivnost svojo.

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
| `frontend/.env` | `VITE_API_BASE_URL` | `/api` | Predvidena osnova za klice API-ja; trenutna stran je še ne uporablja. |
| `backend/.env` | `PORT` | `3000` | Vrata API-strežnika. |
| `backend/.env` | `FRONTEND_URL` | `http://localhost:5173` | Naslov frontenda za CORS. Če ni lokalen, se piškotek pošilja samo prek HTTPS. |
| `backend/.env` | `TRUST_PROXY_HOPS` | `0` | Število posrednikov (npr. nginx) pred backendom; potrebno za pravilno omejevanje poskusov po IP. |
| `backend/.env` | `JWT_ACCESS_SECRET` | – | Skrivnost za podpisovanje access tokenov (obvezna). |
| `backend/.env` | `JWT_REFRESH_SECRET` | – | Skrivnost za podpisovanje refresh tokenov (obvezna). |

Vite v razvoju preusmerja zahteve `/api` na `http://localhost:3000`. Ob spremembi vrat backenda posodobi proxy v `frontend/vite.config.ts`. Za produkcijo je treba usmerjanje API-ja nastaviti ločeno.

Dejanski `.env` datoteki Git ignorira, vzorca `.env.example` pa se verzionirata. Spremenljivke `VITE_` so javne v brskalniku. Po spremembi okolja ponovno zaženi ustrezni razvojni strežnik.

## Ukazi

| Ukaz | Namen |
| --- | --- |
| `npm run dev:all` | Hkrati zažene frontend in backend; ob koncu enega ustavi oba. |
| `npm run env:setup` | Ustvari manjkajoči `.env` datoteki iz vzorcev in ohrani obstoječi. |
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

Avtomatizirani testi in ukaz `npm test` še niso nastavljeni.
