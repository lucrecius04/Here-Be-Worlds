import { useEffect, useRef, useState } from 'react';
import { uiT, type Locale } from '../../lib/i18n';

/**
 * Pole hledání v úvodu titulní strany (2026-12-15, závěrečný rozbor titulní strany).
 * Samo nehledá: první napsané písmeno, klik nebo Enter otevře panel lupy v hlavičce
 * (`hbw:search` v SiteSearch) i s tím, co čtenář napsal. V poli se pomalu vypisují
 * příklady z atlasu, aby bylo vidět, že hledá světy, místa, postavy i témata.
 */
export default function HeroFind({ locale, examples }: { locale: Locale; examples: string[] }) {
  const [value, setValue] = useState('');
  const [hint, setHint] = useState('');
  const [still, setStill] = useState(true);
  const focused = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    setStill(reduce.matches || examples.length === 0);
  }, [examples.length]);

  // Psací stroj: příklad se vypíše, chvíli postojí a smaže se; pak další.
  useEffect(() => {
    if (still) return undefined;
    let i = 0;
    let pos = 0;
    let dir: 1 | -1 = 1;
    let timer = 0;
    const step = () => {
      const word = examples[i % examples.length];
      if (focused.current || document.hidden) {
        timer = window.setTimeout(step, 600);
        return;
      }
      pos += dir;
      setHint(word.slice(0, pos));
      let wait = dir > 0 ? 95 : 38;
      if (dir > 0 && pos >= word.length) {
        dir = -1;
        wait = 2200;
      } else if (dir < 0 && pos <= 0) {
        dir = 1;
        i += 1;
        wait = 650;
      }
      timer = window.setTimeout(step, wait);
    };
    timer = window.setTimeout(step, 1800);
    return () => window.clearTimeout(timer);
  }, [still, examples]);

  const open = (q: string) => {
    window.dispatchEvent(new CustomEvent('hbw:search', { detail: { q } }));
    setValue('');
  };

  const label = uiT('home2.findLabel', locale);
  const placeholder = still || !hint ? label : uiT('home2.findExample', locale).replace('{q}', hint);

  return (
    <form
      className="hp-find"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        open(value);
      }}
    >
      <svg className="hp-find__glass" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="8.5" cy="8.5" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12.7 12.7 L17.4 17.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <input
        className="hp-find__input"
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        autoComplete="off"
        spellCheck={false}
        onPointerEnter={() => window.dispatchEvent(new Event('hbw:search-prefetch'))}
        onFocus={() => {
          focused.current = true;
          window.dispatchEvent(new Event('hbw:search-prefetch'));
        }}
        onBlur={() => {
          focused.current = false;
        }}
        onClick={() => open(value)}
        onChange={(e) => {
          const q = e.target.value;
          if (q.trim()) open(q);
          else setValue(q);
        }}
      />
      <kbd className="hp-find__key" aria-hidden="true">/</kbd>
    </form>
  );
}
