# wiktor-makowski

Moja osobista strona (AI · Automation · DevOps). Na starcie: landing z asystentem
AI, który odpowiada na pytania o mnie. Docelowo rozbudowana w pełne portfolio.

## Jak to działa
- `index.html` — strona (frontend). Czat woła backend **mojeai** przez `API_BASE`.
- Backend (silnik AI + fakty) żyje w osobnym repo: https://github.com/diablak04/mojeai

## Lokalnie
1. Uruchom backend mojeai:
   ```bash
   cd mojeai && uvicorn app:app --host 0.0.0.0 --port 8000
   ```
2. Otwórz `index.html` w przeglądarce (lub serwuj dowolnym serwerem statycznym).
   Domyślnie łączy się z `http://localhost:8000` — adres zmienisz w `index.html` (`API_BASE`).

## Dalej
- [ ] Sekcje portfolio (o mnie, projekty, skills, kontakt) wokół czatu
- [ ] Backend wystawiony publicznie (domena / Tailscale) + zawężony CORS
- [ ] Hosting strony (GitHub Pages / własny serwer)
