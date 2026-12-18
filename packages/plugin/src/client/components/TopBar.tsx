import { stageLabel } from '../import-progress.js';
import { themes } from '../styles/themes.js';
import { useEffect, useRef, type ReactNode } from 'react';
import brandMark from '../../../icon.svg';
import type { JobState, RepoRecord, UiLanguage, UiTheme } from '@clew/shared/contracts';

export type CenterViewMode = 'split' | 'graph' | 'map' | 'code';

interface TopBarProps {
  openLibrary?: () => void;
  openBook: () => void;
  readingSize: number;
  savingSize: boolean;
  onSize: (size: number) => void;
  theme: UiTheme;
  savingTheme: boolean;
  onTheme: (theme: UiTheme) => void;
  t: (key: string) => string;
  repos: RepoRecord[];
  activeRepoId: string | null;
  onSelectRepo: (repoId: string) => void;
  onOpenImport: () => void;
  activeJob: JobState | null;
  onCancelJob: (jobId: string) => void;
  onOpenPalette: () => void;
  onOpenGlobalSearch: () => void;
  viewMode: CenterViewMode;
  onChangeViewMode: (mode: CenterViewMode) => void;
  language: UiLanguage;
  onLanguage: () => void;
  savingLanguage: boolean;
  onHelp: () => void;
  leftOpen: boolean;
  rightOpen: boolean;
  onToggleLeftRail: () => void;
  onToggleRightDrawer: () => void;
}

export function ClewBrandMark({ size = 20 }: { size?: number }) {
  return <img src={brandMark} width={size} height={size} alt="" aria-hidden="true" />;
}

function ToolbarMenu({
  label,
  children,
  appearance = false,
}: {
  label: string;
  children: ReactNode;
  appearance?: boolean;
}) {
  const root = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function outside(event: Event) {
      const el = root.current;
      if (el?.open && !el.contains(event.target as Node)) el.open = false;
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, []);
  return (
    <details
      className={'clew-toolbar-menu' + (appearance ? ' clew-appearance' : '')}
      ref={root}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          root.current!.open = false;
          root.current!.querySelector('summary')?.focus();
        }
      }}
    >
      <summary
        aria-label={label}
        title={label}
        data-testid={appearance ? 'clew-theme-menu' : undefined}
      >
        {appearance ? (
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8" />
            <path d="M10 2a8 8 0 0 0 0 16Z" fill="currentColor" />
          </svg>
        ) : (
          label
        )}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 4l4 4 4-4" stroke="currentColor" fill="none" strokeWidth="1.4" />
        </svg>
      </summary>
      <div
        className="clew-menu-items"
        onClick={(e) => {
          if ((e.target as Element).closest('button')) root.current!.open = false;
        }}
      >
        {children}
      </div>
    </details>
  );
}

export function TopBar({
  readingSize,
  openLibrary,
  openBook,
  savingSize,
  onSize,
  theme,
  onTheme,
  savingTheme,
  t,
  repos,
  activeRepoId,
  onSelectRepo,
  onOpenImport,
  activeJob,
  onCancelJob,
  onOpenPalette,
  onOpenGlobalSearch,
  viewMode,
  onChangeViewMode,
  language,
  onLanguage,
  savingLanguage,
  onHelp,
  leftOpen,
  rightOpen,
  onToggleLeftRail,
  onToggleRightDrawer,
}: TopBarProps) {
  const isRunning =
    activeJob !== null &&
    activeJob.stage !== 'ready' &&
    activeJob.stage !== 'cancelled' &&
    activeJob.stage !== 'failed';

  return (
    <header className="clew-topbar">
      <div className="clew-topbar-left">
        <div className="clew-brand-inline" title={t('ui.readOnlyTooltip')}>
          <ClewBrandMark size={31} />
          <span className="clew-brand-name">{t('panel.label')}</span>
        </div>
        <select
          className="clew-select"
          value={activeRepoId ?? ''}
          onChange={(e) => onSelectRepo(e.target.value)}
          aria-label={t('ui.selectRepo')}
          data-testid="clew-repo-select"
        >
          {repos.length === 0 && <option value="">{t('ui.noRepoOption')}</option>}
          {repos.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} {r.git.branch} {r.git.headSha?.slice(0, 8)}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="clew-btn"
          disabled={isRunning && activeJob?.kind === 'index'}
          onClick={onOpenImport}
          data-testid="clew-import-btn"
        >
          + {t('ui.importRepo')}
        </button>
      </div>

      {isRunning && activeJob && (
        <div className="clew-import-status" data-testid="clew-job-progress">
          <span role="status">{stageLabel(activeJob, t)}</span>
          {activeJob.readable && <small>{t('ui.importModal.readable')}</small>}
          <button
            type="button"
            className="clew-text-btn"
            onClick={() => onCancelJob(activeJob.jobId)}
            data-testid="clew-cancel-job"
          >
            {t('ui.cancel')}
          </button>
        </div>
      )}
      <div className="clew-topbar-right">
        {activeRepoId && (
          <>
            <button
              type="button"
              className="clew-btn"
              aria-pressed={viewMode === 'map'}
              data-testid="clew-atlas"
              onClick={() => onChangeViewMode(viewMode === 'map' ? 'code' : 'map')}
            >
              {viewMode === 'map' ? t('ui.view.code') : 'Atlas'}
            </button>
            {openLibrary && (
              <button className="clew-text-btn" onClick={openLibrary}>
                {t('ui.study.library')}
              </button>
            )}
            <button
              type="button"
              className="clew-text-btn"
              onClick={openBook}
              data-testid="clew-book"
            >
              {t('ui.book.open')}
            </button>
            <ToolbarMenu label={t('ui.find')}>
              <button
                type="button"
                onClick={onOpenPalette}
                disabled={!activeRepoId}
                data-testid="clew-cmd-p-btn"
              >
                {t('ui.help.findFile')} <kbd>Ctrl P</kbd>
              </button>
              <button
                type="button"
                onClick={onOpenGlobalSearch}
                disabled={!activeRepoId}
                data-testid="clew-search-btn"
              >
                {t('ui.help.findText')} <kbd>Ctrl ⇧ F</kbd>
              </button>
            </ToolbarMenu>
            <ToolbarMenu label={t('ui.viewMode')}>
              {(['split', 'graph', 'map', 'code'] as const).map((mode) => (
                <button
                  type="button"
                  key={mode}
                  aria-pressed={mode === viewMode}
                  onClick={() => onChangeViewMode(mode)}
                >
                  {t('ui.view.' + mode)} {mode === viewMode && <span>✓</span>}
                </button>
              ))}
              <hr />
              <button type="button" onClick={onToggleLeftRail}>
                {t(leftOpen ? 'ui.hideFiles' : 'ui.showFiles')}
              </button>
              <button type="button" onClick={onToggleRightDrawer}>
                {t(rightOpen ? 'ui.hideAssistant' : 'ui.showAssistant')}
              </button>
            </ToolbarMenu>
          </>
        )}
        {activeRepoId && (
          <div className="clew-panel-controls">
            {(['left', 'right'] as const).map((side) => {
              const left = side === 'left',
                open = left ? leftOpen : rightOpen;
              const label = t(
                left
                  ? open
                    ? 'ui.hideFiles'
                    : 'ui.showFiles'
                  : open
                    ? 'ui.hideAssistant'
                    : 'ui.showAssistant',
              );
              return (
                <button
                  key={side}
                  className="clew-panel-toggle"
                  type="button"
                  title={label + (left ? ' (Ctrl/⌘ B)' : ' (Ctrl/⌘ Alt B)')}
                  aria-expanded={open}
                  aria-label={label}
                  aria-controls={'clew-side-' + side}
                  data-testid={'clew-toggle-' + side}
                  onClick={left ? onToggleLeftRail : onToggleRightDrawer}
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 18 18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    aria-hidden="true"
                  >
                    <rect x="1.5" y="2.5" width="15" height="13" rx="2" />
                    <path d={left ? 'M7 3v12' : 'M11 3v12'} />
                    {open && (
                      <rect
                        x={left ? 2 : 11.5}
                        y="3"
                        width="4.5"
                        height="12"
                        rx="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    )}
                  </svg>
                </button>
              );
            })}
          </div>
        )}
        <ToolbarMenu appearance label={t('ui.theme.title')}>
          <label className="clew-size-control">
            {t('ui.reader.font')}
            <select
              data-testid="clew-reading-size"
              aria-label={t('ui.reader.font')}
              disabled={savingSize}
              value={readingSize}
              onChange={(e) => onSize(Number(e.target.value))}
            >
              {[13, 14, 15, 16, 17, 18, 19, 20].map((n) => (
                <option key={n} value={n}>
                  {n} px
                </option>
              ))}
            </select>
          </label>
          <strong>{t('ui.theme.title')}</strong>
          {(['host', ...Object.keys(themes)] as UiTheme[]).map((key) => {
            const p = key === 'host' ? null : themes[key];
            return (
              <button
                type="button"
                disabled={savingTheme}
                data-testid={'clew-theme-' + key}
                key={key}
                aria-pressed={theme === key}
                onClick={() => onTheme(key)}
              >
                <span className="clew-swatch" style={{ background: p?.code }}>
                  {p &&
                    [p.accent, p.verified, p.keyword].map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                </span>
                {t('ui.theme.' + key)}
                <span>{key === theme ? '✓' : ''}</span>
              </button>
            );
          })}
        </ToolbarMenu>
        <button
          type="button"
          className="clew-text-btn"
          data-testid="clew-language"
          title={t('ui.switchLanguage')}
          aria-label={t('ui.switchLanguage')}
          disabled={savingLanguage}
          onClick={onLanguage}
        >
          {language === 'zh' ? 'English' : '中文'}
        </button>
        <button
          type="button"
          className="clew-text-btn"
          title={t('ui.help.title') + ' (F1)'}
          data-testid="clew-help-btn"
          onClick={onHelp}
        >
          {t('ui.help.button')}
        </button>
      </div>
    </header>
  );
}
