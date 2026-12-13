import type { ReadingStop } from '../reading-guide.js';

export interface GuideProps {
  currentStop: ReadingStop | null;
  t: (key: string) => string;
  stops: ReadingStop[];
  calls: boolean;
  onSwitch?: () => void;
  activeFile: string | null;
  line?: number;
  open: (step: ReadingStop) => void;
  draft: (text: string) => void;
}

export function ReadingGuide({
  t,
  stops,
  calls,
  onSwitch,
  activeFile,
  line,
  open,
  draft,
  currentStop,
}: GuideProps) {
  const matches = (s: ReadingStop) => s.file === activeFile && s.line === line;
  const index =
    currentStop && matches(currentStop) && stops.includes(currentStop)
      ? stops.indexOf(currentStop)
      : stops.findIndex(matches);
  const current = stops[index];
  const next = stops[index + 1];
  return (
    <section className="clew-guide" data-testid="clew-guide">
      <header>
        <strong>{t(calls ? 'ui.guide.follow' : 'ui.guide.start')}</strong>
        {onSwitch && (
          <button
            type="button"
            className="clew-text-btn"
            onClick={onSwitch}
            data-testid="clew-guide-switch"
          >
            {t(calls ? 'ui.guide.repo' : 'ui.guide.chain')} ⇄
          </button>
        )}
      </header>
      <p>
        {t(!stops.length ? 'ui.guide.empty' : calls ? 'ui.guide.chainHint' : 'ui.guide.repoHint')}
      </p>
      <ol>
        {stops.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              data-testid="clew-guide-stop"
              aria-current={index === i ? 'step' : undefined}
              onClick={() => open(s)}
              title={s.file + ':' + s.line}
            >
              <span>{i + 1}</span>
              <div>
                <strong>
                  {!calls && t('ui.guide.' + s.kind)} {s.symbolName}
                </strong>
                <code dir="ltr">
                  {s.file}:{s.line}
                </code>
              </div>
            </button>
          </li>
        ))}
      </ol>
      {current && (
        <div className="clew-lesson">
          <strong>
            {t('ui.guide.observe')} · {index + 1}/{stops.length}
          </strong>
          <p>{t('ui.guide.' + current.kind + 'Hint')}</p>
          <button
            type="button"
            className="clew-text-btn"
            data-testid="clew-guide-draft"
            onClick={() => draft(t('ui.guide.' + current.kind + 'Ask'))}
          >
            {t('ui.guide.draft')} →
          </button>
        </div>
      )}
      {stops.length > 0 && (
        <div className="clew-guide-nav">
          {index > 0 && (
            <button type="button" className="clew-btn" onClick={() => open(stops[index - 1]!)}>
              ← {t('ui.guide.back')}
            </button>
          )}
          <button
            type="button"
            className="clew-btn clew-btn-primary"
            data-testid="clew-guide-next"
            onClick={() => open(next ?? stops[0]!)}
          >
            {t(index < 0 ? 'ui.guide.begin' : next ? 'ui.guide.next' : 'ui.guide.restart')} →
          </button>
        </div>
      )}
      <details>
        <summary>{t('ui.guide.terms')}</summary>
        {['symbol', 'caller', 'evidence'].map((k) => (
          <div key={k}>
            <strong>{t('ui.guide.' + k)}</strong>
            <p>{t('ui.guide.' + k + 'Body')}</p>
          </div>
        ))}
      </details>
    </section>
  );
}
