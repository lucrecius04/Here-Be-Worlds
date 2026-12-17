/**
 * Služby, které web potřebuje až před spuštěním (závěrečný rozbor titulní strany 2026-12-15).
 * Dokud je hodnota prázdná, služba se nenačte a nic se nikam neposílá.
 *
 * GOATCOUNTER: kód webu z goatcounter.com (počítadlo návštěv bez cookies a bez lišty se souhlasem),
 *   např. 'herebeworlds' pro https://herebeworlds.goatcounter.com. Účet zakládá majitel.
 * BUTTONDOWN: uživatelské jméno z buttondown.com (odběr novinek e-mailem, s potvrzením adresy),
 *   formulář posílá na https://buttondown.com/api/emails/embed-subscribe/<jméno>. Účet zakládá majitel.
 *   Dokud je prázdné, pole odběru na titulní straně není vidět; náhled ukáže `?navrh` v adrese
 *   (odeslání pak jen ukáže potvrzení, nic neodejde).
 */
export const GOATCOUNTER = '';
export const BUTTONDOWN = '';

/**
 * Adresa pro přímý e-mail pod formulářem Kontaktu (dávka 1 Gemini, 2026-12-16; od 2026-12-18 nastavená):
 * řádek „Raději e-mailem?“ ukáže tuhle adresu. Prázdná = řádek se neukáže. Pošta na ni jde přes
 * Cloudflare Email Routing (doména herebeworlds.org) do schránky atlasu herebeworlds@gmail.com.
 */
export const CONTACT_EMAIL = 'contact@herebeworlds.org';

/**
 * Odesílání formuláře Kontaktu (od 2026-12-18 Web3Forms, zdarma 250 zpráv měsíčně): adresa služby
 * pro formuláře a její klíč. Dokud je adresa prázdná, formulář nic neodesílá a říká to otevřeně
 * (audit Fable O-1, 2026-12-17: dřív hlásil „Zpráva byla úspěšně odeslána“) a výzvy „Našel jsi v textu
 * chybu? Napiš nám“ pod kronikou se neukazují.
 */
export const CONTACT_ENDPOINT = 'https://api.web3forms.com/submit';
/** Veřejný klíč formuláře Web3Forms (účet herebeworlds@gmail.com, formulář „Here Be Worlds – Kontakt“,
 *  zprávy chodí na contact@herebeworlds.org). Klíč je veřejný schválně: umí jen poslat zprávu na tu adresu. */
export const CONTACT_KEY = 'bf4b36bd-8aeb-4a0e-8205-942fb1070e50';
export const CONTACT_LIVE = Boolean(CONTACT_ENDPOINT);

/**
 * Přepínač jazyka v hlavičce (audit Fable X-1, 2026-12-17): dokud anglická verze není hotová, přepínač
 * není vidět a web je vždy česky, i když si čtenář dřív uložil angličtinu. Anglická verze vznikne jako
 * samostatné vydání (rozhodnutí o adresách čeká, docs/stav.md); pro práci na překladu stačí přepnout na true.
 */
export const EN_ENABLED = false;

/**
 * Podpis pod úvodním textem O atlasu (2026-12-17, majitel: místo „Tým Here Be Worlds“ jméno a země, text
 * v jednotném čísle). Příjmení doplní majitel; prázdné = podpis jen křestním jménem.
 */
export const AUTHOR_NAME = 'Ladislav Vávra';
export const AUTHOR_PLACE = 'Česká republika';

/**
 * Web před spuštěním (majitel 2026-12-18: „nechci být ještě online“): všechny stránky mají
 * `noindex, nofollow` a robots.txt zakazuje procházení. Při spuštění přepnout na false
 * a v Settings → Pages repozitáře znovu zadat vlastní doménu herebeworlds.org.
 */
export const SITE_HIDDEN = true;
