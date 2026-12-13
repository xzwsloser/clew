import { useEffect, useRef, type ReactNode } from 'react';
import brandMark from '../../../icon.svg';
import type { JobState, RepoRecord, UiLanguage } from '@clew/shared/contracts';

export type CenterViewMode = 'split' | 'graph' | 'code';

interface TopBarProps {
  t: (key: string) => string;
  repos: RepoRecord[];
  activeRepoId: string | null;
  onSelectRepo: (repoId: string) => void;
  onOpenImport: () => void;
  goalInput: string;
  onGoalInputChange: (value: string) => void;
  onRunTrace: () => void;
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

function ToolbarMenu({ label, children }: { label: string; children: ReactNode }) {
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
      className="clew-toolbar-menu"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          root.current!.open = false;
          root.current!.querySelector('summary')?.focus();
        }
      }}
    >
      <summary>
        {label}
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
  t,
  repos,
  activeRepoId,
  onSelectRepo,
  onOpenImport,
  goalInput,
  onGoalInputChange,
  onRunTrace,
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
          onClick={onOpenImport}
          data-testid="clew-import-btn"
        >
          + {t('ui.importRepo')}
        </button>
      </div>

      {activeRepoId && (
        <form
          className="clew-goal-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isRunning && activeRepoId && goalInput.trim()) onRunTrace();
          }}
        >
          <input
            type="text"
            className="clew-goal-input"
            value={goalInput}
            onChange={(e) => onGoalInputChange(e.target.value)}
            maxLength={4000}
            aria-label={t('ui.goalPlaceholder')}
            placeholder={t('ui.goalPlaceholder')}
            disabled={!activeRepoId}
            data-testid="clew-goal-input"
          />
          {isRunning && activeJob ? (
            <button
              type="button"
              className="clew-btn clew-btn-danger"
              onClick={() => onCancelJob(activeJob.jobId)}
              data-testid="clew-cancel-job"
            >
              {t('ui.cancel')} · {t('ui.stage.' + activeJob.stage)}
            </button>
          ) : (
            <button
              type="submit"
              className="clew-btn clew-btn-primary"
              disabled={!activeRepoId || !goalInput.trim()}
              data-testid="clew-trace-submit"
            >
              {t('ui.traceBtn')}
            </button>
          )}
        </form>
      )}

      <div className="clew-topbar-right">
        {activeRepoId && (
          <>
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
              {(['split', 'graph', 'code'] as const).map((mode) => (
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
