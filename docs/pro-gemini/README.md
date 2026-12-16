# Podklady pro Gemini

Složka pro práci s Gemini na posouzení webu (role A), redakci textů (role B) a později kontrole kategorií (role C). Zadání a rozhodnutí: Claude Docs „Zadání pro Gemini — posouzení webu a redakce textů“ (https://claude.ai/artifact/MKhmMbbGaaJ9y8T5ZQFimx).

| Soubor | Co v něm je | Jak vzniká |
| --- | --- | --- |
| `00-pokyny-gemu.md` | Krátký text do pokynů Gemu | ručně |
| `01-pravidla.md` | Role, zásady, slovník atlasu, tvar odevzdávky | ručně |
| `02-mapa-webu.md` | Všechny stránky, co na nich je, odkud se berou texty | ručně, po větší změně webu upravit |
| `03-pojmy-a-kategorie.md` | Pojmy z Vysvětlivek, archetypy, souřadnice, charakter, typy triád, kruhy poetiky, témata | `npm run gemini` |
| `04-stylova-prirucka.md` | Druhy krátkých textů, styl, zkušební návrhy | ručně |
| `05-statistika-opakovani.md` | Kde se slova a obraty opakují hustě | `npm run gemini` |
| `zadani/` | Zadání jednotlivých dávek (celé, ke zkopírování) | ručně |
| `vystupy/` | Sem píše Gemini své výstupy | Gemini |

Dávky (snímky stránek, rejstřík krátkých textů, kusy dlouhých textů) se neukládají do repozitáře; skládají se do `bundles/gemini/` a majitel je dostane v konverzaci.

## Doporučená cesta: Google Antigravity

Antigravity (agentní editor od Googlu s Gemini) pracuje přímo nad repozitářem: přečte si kroniky, data i tyto podklady sám a web si otevře ve vlastním prohlížeči. Nic se nemusí nahrávat ani fotit.

1. V Antigravity otevři složku s klonem repozitáře (`git pull` na `main`, ať je aktuální).
2. Pro každou dávku spusť nového agenta a vlož mu zadání dávky (celé zadání je v `zadani/`).
3. Agent nic na webu nemění; svůj výstup zapíše do `docs/pro-gemini/vystupy/<dávka>.md`. Ten soubor pošli Claudovi (nebo ho pushni, Claude si ho stáhne).
4. Kdyby agent přesto sáhl do jiných souborů, vrať je (`git checkout -- .` mimo složku `vystupy/`).

## Náhradní cesty

- **Google AI Studio:** do uložených systémových pokynů (Saved system instructions) vlož `00-pokyny-gemu.md`, do chatu přilož soubory `01`–`05` a soubory dávky. Soubory tam po čase vyprší, u každé dávky je přilož znovu.
- **Aplikace Gemini:** Gems pro osobní účty skončily (od 17. 11. 2026 jen ke čtení, 17. 12. 2026 zmizí); nahrazují je Skills. Pokyny `00` se dají uložit jako skill, soubory `01`–`05` a soubory dávky se přikládají do chatu.

## Jak založit Gem (jednou, jen dokud Gems existují)

1. Na https://gemini.google.com otevři vlevo **Gems** (Prozkoumat Gems) a **Nový Gem**.
2. Jméno: **Here Be Worlds — redaktor**.
3. Do **Pokyny** vlož celý obsah souboru `00-pokyny-gemu.md`.
4. Do **Znalosti (Knowledge)** nahraj soubory `01` až `05` (Gem jich unese nejvýš 10).
5. Ulož.

Po změně webu nebo textů pusť `npm run gemini` a v Gemu vyměň soubory `03` a `05` (případně i ostatní, které se změnily).

## Jak pracovat s dávkou

1. Pro každou dávku otevři **nový chat** s tímto Gemem (dlouhé chaty ztrácejí přehled).
2. Přilož soubory dávky a vlož zadání dávky (je vždy v jejím README).
3. Odpověď Gemini zkopíruj nebo ulož a pošli Claudovi. Claude každou změnu ověří proti kronikám a slovníku a předloží ji ke schválení.
4. Do webu jde jen to, co majitel schválí.
