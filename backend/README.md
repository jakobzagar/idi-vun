# Backend v Dockerju

Ukaze izvedi iz korena repozitorija. Obe sliki uporabljata Node.js 24 Alpine in skupni `package-lock.json`. Docker uporabi `backend/Dockerfile.dockerignore`. Privzeti cilj je `production`.

## Gradnja

```bash
docker build -f backend/Dockerfile --target development -t idi-vun-backend:development .
docker build -f backend/Dockerfile --target production -t idi-vun-backend:production .
```

Razvojna slika vsebuje izvorno kodo, Prisma CLI, TypeScript, ESLint in tsx. Produkcijska slika ločeno namesti izvajalne odvisnosti in zažene prevedeno kodo.

## Zagon

Pripravi `backend/.env` po navodilih [za lokalni zagon](../README.md#lokalni-zagon). Nastavi `FRONTEND_URL`, ločeni skrivnosti `JWT_ACCESS_SECRET` in `JWT_REFRESH_SECRET` ter `DATABASE_URL`. Vrednosti za Docker vpiši brez narekovajev. Za lokalno bazo na Docker Desktop uporabi naslov `host.docker.internal` namesto `localhost`. Če želiš ohraniti lokalno nastavitev baze, lahko naslov za kontejner prepišeš z dodatnim argumentom `-e DATABASE_URL` in izvoženo spremenljivko v lupini.

### Razvoj

Za samodejni ponovni zagon ob spremembah priklopi lokalno mapo `src`. Ločen nosilec za `generated` ohrani Prisma Client iz slike. Po spremembi sheme ali odvisnosti ponovno zgradi sliko in ustvari nov kontejner.

```bash
docker run --rm --name idi-vun-api --env-file backend/.env \
    -p 127.0.0.1:3000:3000 -v idi-vun-dev-uploads:/app/backend/uploads \
    -v "$PWD/backend/src:/app/backend/src:ro" -v /app/backend/src/generated \
    idi-vun-backend:development
```

### Produkcija

```bash
docker run --rm --name idi-vun-api --env-file backend/.env \
    -p 127.0.0.1:3000:3000 -v idi-vun-uploads:/app/backend/uploads \
    idi-vun-backend:production
```

Ob spremembi `PORT` prilagodi tudi notranja vrata pri `-p`. Fotografije se ohranijo na nosilcu `idi-vun-uploads`. Proces teče kot uporabnik `node`. Migracije izvedi ločeno pred uporabo aplikacije.

## Preverjanje

```bash
curl -i http://localhost:3000/api/health
docker inspect --format '{{.State.Health.Status}}' idi-vun-api
```

Ob povezavi s PostgreSQL dobiš HTTP 200 in `{"status":"ok","database":"connected"}`. Če baza ni dosegljiva, API vrne HTTP 503. Preverjanje izvede `SELECT 1` in ne preverja stanja migracij.
