import { parseSource, type SourceRef } from '../book.js';
import { memo, useDeferredValue, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const extensions = [remarkGfm];
// Source snippets and model-generated notes are untrusted. Render React elements
// only. Images stay local as alt text and links require an explicit web URL.
export const MarkdownNote = memo(function MarkdownNote({
  text,
  onSource,
}: {
  text: string;
  onSource?: (place: SourceRef) => void;
}) {
  return (
    <div className="clew-markdown">
      <Markdown
        remarkPlugins={extensions}
        skipHtml
        components={{
          a: ({ href, children }) => {
            const place = href ? parseSource(href) : undefined;
            if (place && onSource)
              return (
                <button
                  type="button"
                  className="clew-source-link"
                  title={place.file}
                  onClick={() => onSource(place)}
                >
                  {children} ↗
                </button>
              );
            return href && /^https?:\/\//i.test(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            );
          },
          img: ({ alt }) => <span>{alt}</span>,
          table: ({ children }) => (
            <div className="clew-table-clip">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
});

const formats = [
  ['bold', 'B', '**', '**'],
  ['heading', 'H', '## ', ''],
  ['list', '•', '- ', ''],
  ['task', '☑', '- [ ] ', ''],
  ['quote', '❯', '> ', ''],
  ['code', '</>', '\x60\x60\x60\n', '\n\x60\x60\x60'],
] as const;

export function MarkdownEditor({
  value,
  onChange,
  t,
  inputRef,
  testId,
}: {
  value: string;
  onChange: (v: string) => void;
  t: (key: string) => string;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  testId?: string;
}) {
  const local = useRef<HTMLTextAreaElement>(null);
  const ref = inputRef ?? local;
  const [wide, setWide] = useState(false);
  const live = useDeferredValue(value);
  const dialog = useRef<HTMLDialogElement>(null);
  const cursor = useRef<[number, number] | null>(null);
  function switchSize() {
    if (ref.current) cursor.current = [ref.current.selectionStart, ref.current.selectionEnd];
    setPreview(false);
    setWide(!wide);
  }
  useLayoutEffect(() => {
    const panel = dialog.current;
    if (panel) panel.showModal();
    if (cursor.current && ref.current) {
      ref.current.focus();
      ref.current.setSelectionRange(...cursor.current);
      cursor.current = null;
    }
    return () => panel?.close();
  }, [wide, ref]);
  const [preview, setPreview] = useState(false);
  function insert(prefix: string, suffix: string) {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart,
      end = el.selectionEnd;
    const before = value.slice(0, start);
    const selected = value.slice(start, end);
    if (prefix !== '**' && before && !before.endsWith('\n')) prefix = '\n' + prefix;
    let inserted = selected;
    if (!suffix && selected.includes('\n')) {
      const marker = prefix.trimStart();
      inserted = selected.replaceAll('\n', '\n' + marker);
    }
    onChange(before + prefix + inserted + suffix + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + inserted.length + prefix.length);
    });
  }
  const editor = (
    <div className="clew-md-editor">
      <div className="clew-md-tools">
        {!preview &&
          formats.map(([name, label, left, right]) => (
            <button
              type="button"
              key={name}
              title={t('ui.md.' + name)}
              aria-label={t('ui.md.' + name)}
              onClick={() => insert(left, right)}
            >
              {label}
            </button>
          ))}
        {wide ? (
          <span>{t('ui.md.live')}</span>
        ) : (
          <button
            type="button"
            aria-pressed={preview}
            data-testid="clew-md-preview"
            onClick={() => {
              setPreview(!preview);
              if (preview) requestAnimationFrame(() => ref.current?.focus());
            }}
          >
            {t(preview ? 'ui.md.write' : 'ui.md.preview')}
          </button>
        )}
        <button
          type="button"
          data-testid="clew-note-expand"
          title={t(wide ? 'ui.chat.shrink' : 'ui.chat.expand')}
          aria-label={t(wide ? 'ui.chat.shrink' : 'ui.chat.expand')}
          onClick={switchSize}
        >
          {wide ? '↙' : '↗'}
        </button>
      </div>
      {preview ? (
        <div className="clew-md-preview">
          <MarkdownNote text={value || t('ui.md.empty')} />
        </div>
      ) : (
        <textarea
          ref={ref}
          rows={6}
          className="clew-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !(e.ctrlKey || e.metaKey)) return;
            if (e.key === 'Enter') {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
            if (e.key.toLowerCase() === 'b') {
              e.preventDefault();
              e.stopPropagation();
              insert('**', '**');
            }
          }}
          placeholder={t('ui.annotations.bodyPlaceholder')}
          aria-label={t('ui.annotations.bodyPlaceholder')}
          data-testid={testId}
        />
      )}
      {wide && (
        <div className="clew-live-preview">
          <MarkdownNote text={live || t('ui.md.empty')} />
        </div>
      )}
    </div>
  );
  if (!wide) return editor;
  return (
    <dialog
      ref={dialog}
      className="clew-wide-note"
      aria-label={t('ui.md.live')}
      onKeyDown={(e) => e.stopPropagation()}
      onCancel={(e) => {
        e.preventDefault();
        switchSize();
      }}
    >
      {editor}
      <footer>
        <span>Markdown · Ctrl / ⌘ + Enter</span>
        <button className="clew-btn" type="button" onClick={switchSize}>
          {t('ui.chat.shrink')}
        </button>
        <button type="submit" className="clew-btn clew-btn-primary" disabled={!value.trim()}>
          {t('ui.annotations.save')}
        </button>
      </footer>
    </dialog>
  );
}
