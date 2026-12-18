import { useEffect, useRef, useState, type FormEvent } from 'react';
import { withBase } from '../../lib/base-url';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import '../../styles/contact.css';
import { CONTACT_EMAIL, CONTACT_ENDPOINT, CONTACT_KEY, CONTACT_LIVE } from '../../lib/site-config';

type Topic = 'fact' | 'world' | 'collab' | 'other';
type Props = { base: string; worldNames: Record<string, { cs: string; en: string }> };

const TOPICS: { id: Topic; label: string; ph: string; tip: string; slug: string }[] = [
  { id: 'fact', label: 'contact.topicFact', ph: 'contact.phFact', tip: 'contact.tipFact', slug: 'oprava' },
  { id: 'world', label: 'contact.topicWorld', ph: 'contact.phWorld', tip: 'contact.tipWorld', slug: 'svet' },
  { id: 'collab', label: 'contact.topicCollab', ph: 'contact.phCollab', tip: 'contact.tipCollab', slug: 'spoluprace' },
  { id: 'other', label: 'contact.topicOther', ph: 'contact.messagePlaceholder', tip: 'contact.tipOther', slug: 'jine' },
];


const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = { email?: string; message?: string };
type Status = 'idle' | 'sending' | 'sent' | 'error' | 'unsure';

export default function ContactPage({ base, worldNames }: Props) {
  const locale = useLocale();
  const tr = (k: string) => uiT(`contact.${k}`, locale);
  const [topic, setTopic] = useState<Topic>('fact');
  const [world, setWorld] = useState<string>('');
  const [place, setPlace] = useState<string>('');
  const [version, setVersion] = useState<string>('');
  // formulář jde odeslat až s obsluhou: bez skriptu by prohlížeč poslal zprávu do adresy stránky (audit Astra O-101)
  const [ready, setReady] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [sentTo, setSentTo] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);

  // odkaz z kroniky nebo Faktografie: ?tema=oprava&svet=<id>&misto=kronika|faktografie&verze=<datum úpravy>
  useEffect(() => {
    setReady(true);
    const q = new URLSearchParams(location.search);
    const t = TOPICS.find((x) => x.slug === q.get('tema'));
    if (t) setTopic(t.id);
    const w = q.get('svet') ?? '';
    if (worldNames[w]) setWorld(w);
    const m = q.get('misto');
    if (m === 'kronika' || m === 'faktografie') setPlace(m);
    const v = (q.get('verze') ?? '').slice(0, 40);
    if (v && /^[\p{L}\d .]+$/u.test(v)) setVersion(v);
  }, [worldNames]);

  useEffect(() => {
    if (status === 'sent') sentRef.current?.focus();
  }, [status]);

  const current = TOPICS.find((x) => x.id === topic)!;
  const worldName = world ? worldNames[world]?.[locale] ?? worldNames[world]?.cs : '';
  const placeName = place === 'kronika' ? tr('placeChronicle') : place === 'faktografie' ? tr('placeAppendices') : '';
  const placeLabel = placeName && version ? `${placeName}, ${tr('placeVersion').replace('{date}', version)}` : placeName;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    const next: Errors = {};
    if (!email) next.email = tr('errEmail');
    else if (!EMAIL_RE.test(email)) next.email = tr('errEmailBad');
    if (!message) next.message = tr('errMessage');
    setErrors(next);
    if (next.email || next.message) {
      form.querySelector<HTMLElement>(next.email ? '[name="email"]' : '[name="message"]')?.focus();
      return;
    }
    data.set('topic', uiT(current.label, 'cs'));
    if (worldName) data.set('world', placeLabel ? `${worldName} (${placeLabel})` : worldName);
    data.set('subject', [uiT('contact.mailSubject', 'cs'), uiT(current.label, 'cs'), worldName].filter(Boolean).join(' · '));
    if (!CONTACT_LIVE) return;
    {
      if (CONTACT_KEY) data.set('access_key', CONTACT_KEY);
      data.set('from_name', 'Here Be Worlds – Kontakt');
      data.set('replyto', email);
      data.delete('topicChoice');
      setStatus('sending');
      // úspěch jen s výslovným potvrzením služby; jinak text zůstane a čtenář může zkusit znovu (audit Astra O-103).
      // Časový limit platí až do přečtení odpovědi, ne jen do příchodu hlaviček (audit Astra O-201).
      const abort = new AbortController();
      const timer = window.setTimeout(() => abort.abort(), 20000);
      let reached = false;
      try {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
          signal: abort.signal,
        });
        reached = true;
        if (!res.ok) throw new Error(String(res.status));
        // čtení těla hlídá tentýž limit; zrušení požadavku ho přeruší i tam, kde prohlížeč proud sám nezavře
        const stop = new Promise<never>((_, reject) => abort.signal.addEventListener('abort', () => reject(new Error('timeout'))));
        const body = (await Promise.race([res.json().catch(() => null), stop])) as { success?: boolean } | null;
        if (body?.success !== true) throw new Error('rejected');
      } catch {
        // služba odpověděla, ale potvrzení nedorazilo: zpráva už mohla odejít
        setStatus(reached && abort.signal.aborted ? 'unsure' : 'error');
        return;
      } finally {
        window.clearTimeout(timer);
      }
    }
    setSentTo(email);
    setStatus('sent');
    form.reset();
  };

  const again = () => {
    setStatus('idle');
    setErrors({});
    setWorld('');
    setPlace('');
    setVersion('');
  };

  const label = (text: string, required?: boolean) => (
    <span className="contact-field__label">
      {text}
      {required ? <em className="contact-field__req">({tr('required')})</em> : null}
    </span>
  );

  return (
    <article className="doc contact-page">
      <header className="doc-head page-band is-night contact-head">
        <p className="doc-kicker">{uiT('footer.contact', locale)}</p>
        <h1 className="doc-title">{tr('title')}</h1>
        <p className="doc-lead">{tr('lead')}</p>
      </header>

      <div className="contact-body">
        <div className="contact-desk">
          {status === 'sent' ? (
            <div className="contact-sent" role="status">
              <h2 ref={sentRef} tabIndex={-1} className="contact-sent__title">
                {tr('sentTitle')}
              </h2>
              <p className="contact-sent__text">{tr('sentText').replace('{email}', sentTo)}</p>
              <button type="button" className="contact-sent__again" onClick={again}>
                {tr('sentAgain')}
              </button>
            </div>
          ) : (
            <form ref={formRef} className="contact-form" method="post" onSubmit={onSubmit} noValidate>
              {/* Past na roboty (Web3Forms botcheck): člověk políčko nevidí, robot ho zaškrtne a zprávu služba zahodí. */}
              <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />
              <div className="contact-form__row">
                <label className="contact-field">
                  {label(tr('name'))}
                  <input type="text" name="name" autoComplete="name" placeholder={tr('namePlaceholder')} />
                </label>
                <label className={`contact-field${errors.email ? ' is-invalid' : ''}`}>
                  {label(tr('email'), true)}
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? 'contact-err-email' : undefined}
                    placeholder={tr('emailPlaceholder')}
                    onInput={() => errors.email && setErrors((e) => ({ ...e, email: undefined }))}
                  />
                  {errors.email ? (
                    <span className="contact-field__error" id="contact-err-email">
                      {errors.email}
                    </span>
                  ) : null}
                </label>
              </div>

              <fieldset className="contact-topics">
                <legend>{tr('topic')}</legend>
                {TOPICS.map((x) => (
                  <label key={x.id} className="contact-topic">
                    <input
                      type="radio"
                      name="topicChoice"
                      value={x.id}
                      checked={topic === x.id}
                      onChange={() => setTopic(x.id)}
                    />
                    <span>{uiT(x.label, locale)}</span>
                  </label>
                ))}
              </fieldset>

              {worldName ? (
                <p className="contact-world">
                  <span className="contact-world__label">{tr('world')}</span>
                  <span className="contact-world__name">
                    {worldName}
                    {placeLabel ? <span className="contact-world__place">, {placeLabel}</span> : null}
                  </span>
                  <button
                    type="button"
                    className="contact-world__remove"
                    aria-label={tr('worldRemove')}
                    onClick={() => {
                      setWorld('');
                      setPlace('');
                      setVersion('');
                    }}
                  >
                    ×
                  </button>
                </p>
              ) : null}

              <label className={`contact-field contact-field--message${errors.message ? ' is-invalid' : ''}`}>
                {label(tr('message'), true)}
                <textarea
                  name="message"
                  rows={10}
                  required
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={errors.message ? 'contact-err-message' : undefined}
                  placeholder={uiT(current.ph, locale)}
                  onInput={() => errors.message && setErrors((e) => ({ ...e, message: undefined }))}
                />
                {errors.message ? (
                  <span className="contact-field__error" id="contact-err-message">
                    {errors.message}
                  </span>
                ) : null}
              </label>

              {CONTACT_LIVE ? null : (
                <p className="contact-form__closed" role="note">
                  {tr('closed')}
                </p>
              )}
              <div className="contact-form__foot">
                <button className="contact-form__submit" type="submit" disabled={!ready || !CONTACT_LIVE || status === 'sending'}>
                  {status === 'sending' ? tr('sending') : tr('submit')}
                </button>
                <p className="contact-form__privacy">
                  {tr('privacy')} {CONTACT_LIVE ? tr('delivery') : null}
                </p>
              </div>
              {status === 'error' || status === 'unsure' ? (
                <p className="contact-form__fail" role="alert">
                  {tr(status === 'unsure' ? 'errUnsure' : 'errSend')}
                </p>
              ) : null}
            </form>
          )}
          {CONTACT_EMAIL ? (
            <p className="contact-mail">
              {tr('mailLead')} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
          ) : null}
        </div>

        <aside className="contact-side" aria-labelledby="contact-tips">
          <h2 className="contact-side__title" id="contact-tips">
            {tr('tipsTitle')}
          </h2>
          <dl className="contact-tips">
            {TOPICS.map((x) => (
              <div key={x.id} className={`contact-tip${x.id === topic ? ' is-on' : ''}`}>
                <dt>{uiT(x.label, locale)}</dt>
                <dd>
                  {uiT(x.tip, locale)}
                  {x.id === 'world' ? (
                    <>
                      {' '}
                      <a href={withBase(base, '/o-atlasu/#jak-atlas-vznika')}>{tr('tipWorldLink')}</a>.
                    </>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </article>
  );
}
