import { Fragment } from 'react';
import { disputeTitle, type TriadDispute } from '../../lib/triad-disputes';

/** Text s *kurzívou* (názvy typů) jako prvky Reactu. */
export function DisputeText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

/** Spor o zařazení jako rozbalovací řádek „Proč ne …?“ (stránka světa, Galerie triád, O atlasu). */
export default function TriadDisputeBox({ dispute, title, className = '' }: { dispute: TriadDispute; title?: string; className?: string }) {
  return (
    <details className={`triad-dispute ${className}`.trim()}>
      <summary className="triad-dispute__title">
        <span className="triad-dispute__sign" aria-hidden="true" />
        {title ?? disputeTitle(dispute)}
      </summary>
      <div className="triad-dispute__body">
        {dispute.text.map((p, i) => (
          <p key={i}>
            <DisputeText text={p} />
          </p>
        ))}
      </div>
    </details>
  );
}
