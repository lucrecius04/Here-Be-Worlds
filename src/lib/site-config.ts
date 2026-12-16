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
 * Adresa pro přímý e-mail pod formulářem Kontaktu (dávka 1 Gemini, 2026-12-16): dokud formulář nic neodesílá,
 * řádek „Raději e-mailem?“ ukáže tuhle adresu. Prázdná = řádek se neukáže. Adresu doplní majitel.
 */
export const CONTACT_EMAIL = '';
