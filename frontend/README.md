# Frontend v Dockerju

Ukaze izvedi v korenu repozitorija. Gradnja uporablja skupni `package-lock.json` in npm workspace `frontend`. Docker sam uporabi `frontend/Dockerfile.dockerignore`.

```bash
docker build -f frontend/Dockerfile -t idi-vun-frontend:local .
docker run --rm -p 127.0.0.1:5173:80 idi-vun-frontend:local
```

Odpri [zemljevid](http://localhost:5173/) in [prijavo](http://localhost:5173/login). Nginx streže statične datoteke in ob neposrednem obisku poti aplikacije vrne `index.html`.

## Povezava z API-jem

Za prikaz strani API ni potreben. Za prijavo in registracijo zaženi oba kontejnerja v istem uporabniško določenem Docker omrežju. Backend naj ima omrežno ime `backend` in posluša na vratih 3000. Nginx posreduje zahteve `/api/` brez spreminjanja poti. Če je Nginx edini posrednik in backend ni neposredno izpostavljen, nastavi `TRUST_PROXY_HOPS=1` na backendu.

Če API že teče na gostitelju, lahko naslov vgradiš v frontend ob gradnji. Uporabi isti ukaz za zagon kot zgoraj.

```bash
docker build -f frontend/Dockerfile --build-arg VITE_API_BASE_URL=http://localhost:3000/api -t idi-vun-frontend:local .
```

Naslov mora biti dosegljiv iz brskalnika. Vrednosti `VITE_` so javne.
