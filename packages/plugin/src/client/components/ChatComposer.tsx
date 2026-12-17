import { useRef, useLayoutEffect, useState, type RefObject } from 'react';
import type { ModelRoute } from '@clew/shared/contracts';
import { ModelPicker } from './ModelPicker.js';

interface Props {
  text: string;
  change: (text: string) => void;
  submit: (text: string) => void;
  input: RefObject<HTMLTextAreaElement | null>;
  t: (key: string) => string;
  busy: boolean;
  model?: ModelRoute;
  onModel: (model?: ModelRoute) => void;
  context: string;
  clear?: () => void;
}
export function ChatComposer({
  text,
  change,
  submit,
  input,
  t,
  busy,
  model,
  onModel,
  context,
  clear,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const caret = useRef<[number, number] | null>(null);
  function expand(next: boolean) {
    if (expanded === next) return;
    const field = input.current;
    if (field) caret.current = [field.selectionStart, field.selectionEnd];
    setExpanded(next);
  }
  useLayoutEffect(() => {
    const dialog = modal.current;
    if (dialog) dialog.showModal();
    if (caret.current && input.current) {
      input.current.focus();
      input.current.setSelectionRange(...caret.current);
      caret.current = null;
    }
    return () => dialog?.close();
  }, [expanded, input]);
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = expanded ? '36vh' : Math.max(70, el.scrollHeight + 2) + 'px';
  }, [text, expanded, input]);
  const form = (
    <form
      className="clew-qa-form clew-composer"
      data-expanded={expanded}
      onSubmit={(e) => {
        e.preventDefault();
        if (busy || !text.trim()) return;
        submit(text.trim());
        change('');
        expand(false);
        input.current?.focus();
      }}
    >
      <div className="clew-compose-context">
        <span title={context}>{context}</span>
        {clear && (
          <button
            type="button"
            aria-label={t('ui.chat.remove')}
            title={t('ui.chat.remove')}
            onClick={clear}
          >
            ×
          </button>
        )}
        <button
          type="button"
          title={t(expanded ? 'ui.chat.shrink' : 'ui.chat.expand')}
          aria-label={t(expanded ? 'ui.chat.shrink' : 'ui.chat.expand')}
          data-testid="clew-compose-expand"
          onClick={() => expand(!expanded)}
        >
          {expanded ? '↙' : '↗'}
        </button>
      </div>
      <div className="clew-quick-asks">
        {(clear ? ['learn', 'explain', 'example', 'annotate'] : ['learn', 'example']).map((k) => (
          <button
            type="button"
            className="clew-btn-xs"
            key={k}
            title={t('ui.quick.' + k + 'Text')}
            onClick={() => {
              if (k === 'learn') clear?.();
              const prompt = t('ui.quick.' + k + 'Text');
              change(
                (k === 'learn' ? prompt + text : [text, prompt].filter(Boolean).join('\n')).slice(
                  0,
                  4000,
                ),
              );
              input.current?.focus();
            }}
          >
            {t('ui.quick.' + k)}
          </button>
        ))}
      </div>
      <textarea
        ref={input}
        rows={2}
        className="clew-textarea"
        maxLength={4000}
        value={text}
        onChange={(e) => change(e.target.value)}
        placeholder={t('ui.qa.placeholder')}
        aria-label={t('ui.qa.placeholder')}
        data-testid="clew-qa-input"
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
          if (e.key === 'Escape' && expanded) {
            e.preventDefault();
            e.stopPropagation();
            expand(false);
          }
          if (
            e.key === 'Enter' &&
            ((!expanded && !e.shiftKey) || e.metaKey || e.ctrlKey) &&
            !e.altKey
          ) {
            e.preventDefault();
            if (!busy) e.currentTarget.form?.requestSubmit();
          }
        }}
      />
      <div className="clew-keyhint">
        {text.length >= 3500
          ? text.length + ' / 4000'
          : t(expanded ? 'ui.chat.longKeys' : 'ui.chat.keys')}
      </div>
      <div className="clew-composer-controls">
        <ModelPicker t={t} selected={model} onChange={onModel} disabled={busy} />
        <button
          type="submit"
          className="clew-btn clew-btn-primary"
          data-testid="clew-qa-submit"
          disabled={busy || !text.trim()}
          aria-label={t('ui.qa.askBtn')}
          title={t('ui.qa.askBtn')}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 16V4M4 10l6-6 6 6" />
          </svg>
        </button>
      </div>
    </form>
  );
  return expanded ? (
    <dialog
      ref={modal}
      className="clew-compose-modal"
      aria-label={t('ui.chat.expand')}
      onKeyDown={(e) => e.stopPropagation()}
      onCancel={(e) => {
        e.preventDefault();
        expand(false);
      }}
    >
      {form}
    </dialog>
  ) : (
    form
  );
}
