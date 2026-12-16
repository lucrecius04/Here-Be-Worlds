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

Dávky (snímky stránek, rejstřík krátkých textů, kusy dlouhých textů) se neukládají do repozitáře; skládají se do `bundles/gemini/` a majitel je dostane v konverzaci.

## Jak založit Gem (jednou)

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
