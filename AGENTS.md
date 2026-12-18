# Pro jazykové modely a autory

Here Be Worlds je český kurátorský atlas herních světů (Astro, GitHub Pages).

- **Psaní esejí ke stezkám a studium knih:** začni v `docs/pro-autory/README.md` (příručka pro autory) a `docs/pro-autory/studium-knih.md` (zadání ke studiu knih). Všechno potřebné k jedné stezce složí `npm run bundle:trail -- <id-stezky>` do `bundles/`.
- **Posouzení webu a redakce textů (Gemini, 2026-12):** začni v `docs/pro-gemini/README.md` a `docs/pro-gemini/01-pravidla.md`. Hlavní cesta je chat v aplikaci Gemini se Skillem z `docs/pro-gemini/SKILL.md` a přílohou `AUDIT_CONTEXT.md`. Když pracuješ nad repozitářem (Antigravity), soubory webu neměň; výstup zapiš do `docs/pro-gemini/vystupy/`.
- **Velký audit webu (Codex, GPT Astra 6.3, 2026-12):** zadání `docs/pro-codex/zadani-audit.md`, stav nálezů předchozího auditu `docs/pro-codex/nalezy-fable-stav.md`. Soubory webu neměň; výstup jen do `docs/pro-codex/vystupy/`.
- **Architektura webu, slovník a pravidla kódu:** `CLAUDE.md` (zdroj pravdy pro práci na webu).
- **Fakta o světech** jsou jen v kronikách `content/chronicles/*.md`. Odborné prameny jsou ve výtazích `docs/prameny/`.
