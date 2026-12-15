/**
 * Hlavní výzva titulní strany (2026-12-15 večer, majitel vybral podobu B ze tří): bez obrázku, láká otázka eseje
 * dnešního putování, pod ní velký nápis Vydat se na putování a „Dnes: <putování>“. Dřív výřez plavby s ostrovy
 * (VoyageCta), majitel: opakoval Moře světů hned pod ním, kde pluje stejná loď.
 */
type Props = {
  href: string;
  go: string;
  today: string;
  name: string;
  question?: string;
};

export default function HeroInvite({ href, go, today, name, question }: Props) {
  return (
    <a className="hp-voyage hp-invite" href={href}>
      {question ? <span className="hp-invite__question">{question}</span> : null}
      <span className="hp-voyage__go">{go}</span>
      <span className="hp-voyage__name">
        <span className="hp-voyage__today">{today}</span> {name}
      </span>
    </a>
  );
}
