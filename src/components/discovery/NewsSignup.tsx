import { useEffect, useState } from 'react';
import { uiT, type Locale } from '../../lib/i18n';
import { BUTTONDOWN } from '../../lib/site-config';

/**
 * Odběr novinek e-mailem u řádku Nově v atlasu (závěrečný rozbor titulní strany 2026-12-15).
 * Posílá na Buttondown (site-config.ts), který adresu nejdřív ověří e-mailem. Dokud služba
 * není nastavená, pole se neukáže; `?navrh` v adrese ho ukáže na zkoušku (nic neodejde).
 */
export default function NewsSignup({ locale }: { locale: Locale }) {
  const [shown, setShown] = useState(Boolean(BUTTONDOWN));
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  useEffect(() => {
    if (!BUTTONDOWN && /[?&]navrh\b/.test(window.location.search)) setShown(true);
  }, []);

  if (!shown) return null;

  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('error');
      return;
    }
    if (!BUTTONDOWN) {
      setState('done');
      return;
    }
    setState('sending');
    try {
      const body = new FormData();
      body.append('email', email.trim());
      // Buttondown odpověď do cizí stránky nevrátí (no-cors); potvrzení přijde odběrateli e-mailem.
      await fetch(`https://buttondown.com/api/emails/embed-subscribe/${BUTTONDOWN}`, { method: 'POST', body, mode: 'no-cors' });
      setState('done');
    } catch {
      setState('error');
    }
  };

  if (state === 'done') {
    return (
      <p className="hp-signup hp-signup--done" role="status">
        {uiT('home2.signupDone', locale).replace('{email}', email.trim())}
      </p>
    );
  }

  return (
    <form
      className="hp-signup"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label className="hp-signup__label" htmlFor="hp-signup-email">
        {uiT('home2.signupLabel', locale)}
      </label>
      <span className="hp-signup__field">
        <input
          id="hp-signup-email"
          className="hp-signup__input"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={uiT('home2.signupPlaceholder', locale)}
          value={email}
          aria-invalid={state === 'error'}
          aria-describedby={state === 'error' ? 'hp-signup-error' : undefined}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === 'error') setState('idle');
          }}
        />
        <button className="hp-signup__go" type="submit" disabled={state === 'sending'}>
          {uiT('home2.signupGo', locale)}
        </button>
      </span>
      {state === 'error' ? (
        <span id="hp-signup-error" className="hp-signup__error">
          {uiT('home2.signupError', locale)}
        </span>
      ) : null}
    </form>
  );
}
