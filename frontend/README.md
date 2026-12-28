# Frontend v Dockerju

Ukaze izvedi iz korena repozitorija. Gradnja uporablja Node.js 24 Alpine, skupni `package-lock.json` in npm workspace `frontend`. Docker uporabi `frontend/Dockerfile.dockerignore`. Privzeti cilj je `production`.

## Gradnja

```bash
docker build -f frontend/Dockerfile --target development -t idi-vun-frontend:development .
docker build -f frontend/Dockerfile --target production -t idi-vun-frontend:production .
```

## Razvoj

Vite ob spremembah lokalne kode v `frontend/src` osveži prikaz v brskalniku. Po spremembi odvisnosti ponovno zgradi sliko.

```bash
docker run --rm --name idi-vun-web -p 127.0.0.1:5173:5173 \
    -v "$PWD/frontend/src:/app/frontend/src:ro" \
    idi-vun-frontend:development
```

Brskalnik privzeto kliče `http://localhost:3000/api`. Za prijavo in registracijo zaženi backend z nastavitvijo `FRONTEND_URL=http://localhost:5173`. Drug naslov API-ja lahko podaš ob zagonu z `-e VITE_API_BASE_URL=...` pred imenom slike.

## Produkcija

Pred zagonom ustavi razvojni kontejner s `Ctrl+C`, saj oba primera uporabljata ista vrata.

```bash
docker run --rm --name idi-vun-web -p 127.0.0.1:5173:80 idi-vun-frontend:production
```

Nginx streže statične datoteke in posreduje zahteve `/api/` na `backend:3000`. Za ta način dodaj pri zagonu obeh kontejnerjev `--network ime-omrezja` z imenom obstoječega Docker omrežja, backendu pa še `--network-alias backend`. Če je Nginx edini posrednik in backend ni neposredno izpostavljen, na backendu nastavi `TRUST_PROXY_HOPS=1`.

Če API že teče na gostitelju, lahko namesto tega vgradiš njegov javni naslov ob gradnji. Nato uporabi zgornji ukaz za zagon produkcijske slike.

```bash
docker build -f frontend/Dockerfile --build-arg VITE_API_BASE_URL=http://localhost:3000/api -t idi-vun-frontend:production .
```

## Preverjanje

Odpri [zemljevid](http://localhost:5173/) in neposredno obišči [prijavo](http://localhost:5173/login). Za prikaz obeh strani API ni potreben. Vrednosti `VITE_` so javno vidne v brskalniku.
