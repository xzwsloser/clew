import { useState } from 'react';
import type { Journal } from '@clew/shared/contracts';

export interface Activity {
  notices: Journal['notices'];
  ack: (ids: string[]) => Promise<boolean>;
  clear: () => Promise<boolean>;
  open: (notice: Journal['notices'][number]) => void;
}
export function ChatHeader({
  activity,
  t,
  count,
  busy,
}: {
  activity: Activity;
  t: (key: string) => string;
  count: number;
  busy: boolean;
}) {
  const [shown, show] = useState(false);
  const [confirm, ask] = useState(false);
  const unread = activity.notices.filter((n) => !n.read);
  return (
    <>
      <div className="clew-discussion-head">
        <strong>
          {t('ui.chat.title')}
          {count > 0 ? ' · ' + count : ''}
        </strong>
        <button
          type="button"
          data-testid="clew-inbox"
          aria-expanded={shown}
          onClick={() => {
            show(!shown);
            ask(false);
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M8 16q2 4 4 0M3 14h14c-2-2-2-4-2-6a5 5 0 0 0-10 0c0 2 0 4-2 6ZM10 1v2" />
          </svg>
          {t('ui.chat.notices')}
          {!!unread.length && <b>{unread.length}</b>}
        </button>
      </div>
      {shown && (
        <div className="clew-inbox" data-testid="clew-inbox-list">
          <div className="clew-btn-row">
            <button
              type="button"
              className="clew-text-btn"
              disabled={!unread.length}
              onClick={() => void activity.ack(unread.map((n) => n.id))}
            >
              {t('ui.chat.read')}
            </button>
            <button
              type="button"
              className="clew-text-btn"
              disabled={busy || (!activity.notices.length && !count)}
              onClick={() => ask(!confirm)}
            >
              {t('ui.chat.clear')}
            </button>
          </div>
          {confirm && (
            <div role="alert">
              {t('ui.chat.confirm')}
              <div className="clew-btn-row">
                <button
                  type="button"
                  className="clew-btn-xs"
                  disabled={busy}
                  onClick={async () => {
                    if (await activity.clear()) {
                      ask(false);
                      show(false);
                    }
                  }}
                >
                  {t('ui.chat.clear')}
                </button>
                <button type="button" className="clew-btn-xs" onClick={() => ask(false)}>
                  {t('ui.cancel')}
                </button>
              </div>
            </div>
          )}
          {!activity.notices.length && <p>{t('ui.chat.none')}</p>}
          {activity.notices.map((n) => (
            <button
              type="button"
              className="clew-notice"
              key={n.id}
              data-read={n.read}
              disabled={busy}
              onClick={() => {
                if (!n.read) void activity.ack([n.id]);
                activity.open(n);
                show(false);
              }}
            >
              <strong>{t('ui.chat.' + n.kind)}</strong>
              <time>{new Date(n.at).toLocaleString()}</time>
              <span>{n.label}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
