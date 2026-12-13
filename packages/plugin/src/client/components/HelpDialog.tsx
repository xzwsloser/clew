import { useEffect, useRef } from 'react';
import { ClewBrandMark } from './TopBar.js';

const keys = [
  ['Ctrl / ⌘ + P', 'findFile'],
  ['Ctrl / ⌘ + Shift + F', 'findText'],
  ['Alt + ← / →', 'navigate'],
  ['Ctrl / ⌘ + Enter', 'send'],
  ['Esc', 'close'],
  ['Ctrl / ⌘ + B', 'files'],
  ['Ctrl / ⌘ + Alt + B', 'assistant'],
  ['F1', 'title'],
];

export function HelpDialog({
  t,
  onClose,
  onDiagnostics,
}: {
  t: (key: string) => string;
  onClose: () => void;
  onDiagnostics: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="clew-modal clew-help"
      ref={ref}
      aria-labelledby="clew-help-title"
      data-testid="clew-help"
      onCancel={onClose}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="clew-modal-header">
        <ClewBrandMark size={36} />
        <h2 id="clew-help-title">{t('ui.help.title')}</h2>
        <button
          type="button"
          className="clew-text-btn"
          onClick={onClose}
          aria-label={t('ui.help.close')}
        >
          ×
        </button>
      </div>
      <div className="clew-modal-body">
        {['start', 'guide', 'layout', 'trace', 'selection', 'notes', 'language', 'privacy'].map(
          (key) => (
            <section key={key}>
              <h3>{t('ui.help.' + key)}</h3>
              <p>{t('ui.help.' + key + 'Body')}</p>
            </section>
          ),
        )}
        <h3>{t('ui.help.shortcuts')}</h3>
        <dl>
          {keys.map(([shortcut, action]) => (
            <div key={action}>
              <dt>{t('ui.help.' + action)}</dt>
              <dd>
                <kbd>{shortcut}</kbd>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="clew-help-footer">
        <button
          className="clew-text-btn"
          type="button"
          data-testid="clew-diagnostics-btn"
          onClick={onDiagnostics}
        >
          {t('ui.diagnosticsModal.title')} →
        </button>
        <button className="clew-btn" type="button" onClick={onClose}>
          {t('ui.help.close')}
        </button>
      </div>
    </dialog>
  );
}
