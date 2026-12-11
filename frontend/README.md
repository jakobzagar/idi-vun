# idi-vun

**idi-vun** je spletna platforma za odkrivanje in spremljanje dogodkov po celotni Sloveniji, kjer uporabniki najdejo zanimive dogodke, se jih udeležijo in povežejo z drugimi obiskovalci. Uporabniki lahko dogodke tudi ocenjujejo ter delijo in ocenjujejo fotografije, sistem pa jim glede na interese priporoča prihajajoče dogodke.

**Avtorji:** Filip Gračner, Jakob Rozman, Jakob Žagar, Tjaš Žerovnik, David Motoh, Urh Jelen

## Glavne funkcionalnosti

- **Pregled in iskanje dogodkov**: seznam prihajajočih in preteklih dogodkov, filtriranje po kraju, datumu, vrsti in kategoriji, interaktivni zemljevid ter oznake (rave, koncert, veselica, festival, šport ...).
- **Uporabniški profili in udeležba**: registracija, prijava, urejanje profila, označevanje udeležbe, pregled drugih udeležencev in iskanje ljudi s podobnimi interesi.
- **Deljenje fotografij**: nalaganje fotografij z dogodkov, ocenjevanje, komentiranje in razvrščanje po priljubljenosti.
- **Ocenjevanje dogodkov**: ocene in pisne recenzije, povprečne ocene ter lestvica najbolje ocenjenih dogodkov.
- **Personalizirana priporočila**: priporočanje dogodkov glede na interese in preteklo udeležbo, s prikazom stopnje ujemanja (zvezdice ali odstotki).

## Tehnologije

- [React 19](https://react.dev/)
- [Vite 8](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/) (prek vtičnika `@tailwindcss/vite`)
- ESLint

## Zagon

Potrebuješ [Node.js](https://nodejs.org/) (različica 20.19+ ali 22.12+, kot zahteva Vite) in npm.

```bash
# 1. Kloniraj repozitorij
git clone https://github.com/filipgracner/idi-vun.git
cd idi-vun

# 2. Namesti odvisnosti
npm install

# 3. Zaženi razvojni strežnik
npm run dev
```

Aplikacija je nato dostopna na naslovu, ki ga izpiše Vite (privzeto `http://localhost:5173`).

### Ostali ukazi

| Ukaz              | Opis                                              |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Zažene razvojni strežnik s sprotnim osveževanjem. |
| `npm run build`   | Zgradi produkcijsko različico v mapo `dist/`.     |
| `npm run preview` | Lokalno prikaže zgrajeno produkcijsko različico.  |
| `npm run lint`    | Preveri kodo z ESLint.                            |

## Struktura projekta

```
idi-vun/
├── public/              # Statične datoteke (favicon, ikone)
├── src/
│   ├── assets/          # Slike in ostali viri, uvoženi v kodo
│   ├── App.jsx          # Glavna komponenta aplikacije
│   ├── main.jsx         # Vstopna točka (React render)
│   └── index.css        # Globalni stili (Tailwind)
├── index.html           # HTML predloga
├── vite.config.js       # Konfiguracija Vite (React + Tailwind)
├── eslint.config.js     # Konfiguracija ESLint
└── package.json         # Odvisnosti in skripte
```
