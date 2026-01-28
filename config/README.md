## Config folder

This folder is for **local configuration templates** only.

- Do **not** commit secrets (API keys, tokens).
- Put your real keys in the repo root as **`.env.local`** (it is ignored by git via `.gitignore`).

### Required keys

- `GOOGLE_API_KEY` (Gemini)
- `FINNHUB_API_KEY` (Finnhub)
- `FMP_API_KEY` (Financial Modeling Prep)

