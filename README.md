# wiktor-makowski

Moja osobista strona (AI · Automation · DevOps) — **Next.js (React)**.
Landing z asystentem AI (`<Chat/>` + animowany `<Avatar/>`), docelowo pełne portfolio.

## Stack
- Next.js (App Router) + React — frontend
- Backend AI (silnik + fakty) w osobnym repo: https://github.com/diablak04/mojeai

## Struktura
- `app/page.js` — strona: trzyma stan awatara, renderuje `<Avatar/>` + `<Chat/>`
- `components/Avatar.js` — awatar (parallax 3D + światło + oddech), prop `state`: idle | thinking | speaking
- `components/Chat.js` — czat, woła backend (`/chat`) i steruje stanem awatara
- `app/globals.css` — style
- `public/avatar.webp` — grafika awatara (podmień plik, by zmienić postać)

## Uruchomienie lokalnie
1. Backend mojeai:
   ```bash
   cd mojeai && python -m uvicorn app:app --host 0.0.0.0 --port 8000
   ```
2. Frontend:
   ```bash
   npm install
   npm run dev          # http://localhost:3000
   ```
   Adres backendu: domyślnie `http://localhost:8000`. Zmienisz zmienną środowiskową
   `NEXT_PUBLIC_API_BASE` (np. w `.env.local`).

## Dalej
- [ ] Podmiana awatara na docelowy (sprite-frames / Live2D) — slot `<Avatar/>` gotowy
- [ ] Sekcje portfolio (o mnie, projekty, skills) jako komponenty
- [ ] Hosting: Vercel (`git push` → live) + własna domena; backend wystawiony publicznie + zawężony CORS
