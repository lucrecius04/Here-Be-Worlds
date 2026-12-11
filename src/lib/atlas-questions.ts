/**
 * Vstupy otázkou do atlasu (dávka D shrnutí stavu, 2026-12-11): hotové výběry řečené větou.
 * Každá otázka je kombinace filtrů katalogu (atlas-filters.ts), takže se klikem jen zapnou filtry
 * a výběr jde dál upřesnit i poslat odkazem. Počet světů se počítá z dat, otázka s méně než dvěma světy
 * se neukáže. Texty navrhl atlas, majitel je může přepsat.
 */
import type { LocalizedString } from '../schemas/world';
import type { Filters } from './atlas-filters';

export type AtlasQuestion = { id: string; text: LocalizedString; filters: Filters };

export const ATLAS_QUESTIONS: AtlasQuestion[] = [
  {
    id: 'zatajena-pravda',
    text: { cs: 'Kde pod řádem leží zatajená pravda?', en: 'Where does a hidden truth lie beneath the order?' },
    filters: { sin: 'zatajena-pravda' },
  },
  {
    id: 'krev',
    text: { cs: 'Které světy stojí na krvi?', en: 'Which worlds are built on blood?' },
    filters: { sin: 'krev-v-zakladech' },
  },
  {
    id: 'skoncit',
    text: { cs: 'Udržet svět, nebo ho nechat skončit?', en: 'Keep the world going, or let it end?' },
    filters: { dilemma: 'udrzet-nebo-skoncit' },
  },
  {
    id: 'clovek',
    text: { cs: 'Co je ještě člověk?', en: 'What is still human?' },
    filters: { dilemma: 'co-je-clovek' },
  },
  {
    id: 'hluboko',
    text: { cs: 'Které dějiny sahají přes sto tisíc let?', en: 'Whose history reaches past 100,000 years?' },
    filters: { memory: 'hloubeji' },
  },
  {
    id: 'mytus',
    text: { cs: 'Kde zbyl z dějin jen mýtus?', en: 'Where is history nothing but myth?' },
    filters: { memory: 'jen-mytus' },
  },
  {
    id: 'hrac',
    text: { cs: 'Kde je hráč sám součástí světa?', en: 'Where is the player part of the world?' },
    filters: { perspective: 'hrac-jako-soucast-sveta' },
  },
  {
    id: 'smich',
    text: { cs: 'Kde se dá smát i nad propastí?', en: 'Where can you laugh above the abyss?' },
    filters: { theme: 'humor-irony-exaggeration' },
  },
  {
    id: 'zoufalstvi',
    text: { cs: 'Kde vládne zoufalství?', en: 'Where does despair rule?' },
    filters: { atmosphere: 'zoufalstvi' },
  },
  {
    id: 'trosky',
    text: { cs: 'Co zbude, když civilizace padne?', en: 'What remains when civilization falls?' },
    filters: { theme: 'civilizational-collapse' },
  },
  {
    // Poetika světů (druhé kolo rozboru, C4): způsob Průnik z kruhu Hráč
    id: 'prunik',
    text: { cs: 'Kde se hra obrací přímo k tobě?', en: 'Where does the game turn to you directly?' },
    filters: { narration: 'prunik' },
  },
];
