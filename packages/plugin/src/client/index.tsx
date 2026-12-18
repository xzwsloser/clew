import type { Notebook } from '@clew/shared/contracts';
import { Book } from './components/Book.js';
import { useJournal } from './hooks/useJournal.js';
import { observeImport, importFailure } from './import-progress.js';
import { JobStateSchema } from '@clew/shared/contracts';
import { useReading } from './hooks/useReading.js';
import { readAnalysis, type PendingAnswer } from './analysis-stream.js';
import { usePanels } from './hooks/usePanels.js';
import type { UiTheme } from '@clew/shared/contracts';
import { repositoryGuide, type ReadingStop } from './reading-guide.js';
import { selectionLabel, type SourceSelection } from './source-selection.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AnnotationRecord,
  DefinitionCandidate,
  DefinitionResult,
  ExplorationStep,
  FileStatusRecord,
  FileTreeNode,
  JobState,
  ModelRoute,
  UiLanguage,
  LineCommitInfo,
  ReadingPathRecord,
  ReadingStatus,
  ReferenceHit,
  RepoOverview,
  RepoRecord,
  SymbolPeekResult,
  TraceGraph,
} from '@clew/shared/contracts';
import en from '../../locale/en.json' with { type: 'json' };
import zh from '../../locale/zh.json' with { type: 'json' };
import type { DshClientContext } from '../types/dsh.js';
import { callClewRpc } from './api.js';
import { readerPage, type ReaderLine } from './reader-pages.js';
import { CodeReader, type CodeHighlightBand, type OpenTabState } from './components/CodeReader.js';
import { HelpDialog } from './components/HelpDialog.js';
import { LeftRail } from './components/LeftRail.js';
import {
  CommandPaletteModal,
  DiagnosticsModal,
  GlobalSearchModal,
  ImportRepoModal,
  PeekModal,
} from './components/Modals.js';
import { RightDrawer, type QaExchange, type RightTab } from './components/RightDrawer.js';
import { ClewBrandMark, TopBar, type CenterViewMode } from './components/TopBar.js';
import { TraceGraphCanvas } from './components/TraceGraphCanvas.js';
import { StudyLibrary } from './components/StudyLibrary.js';
import { ArchitectureMap } from './components/ArchitectureMap.js';
import { CLEW_SCOPED_CSS } from './styles.js';

const NS = 'clew';
const PANEL_ID = 'clew';

function flattenDict(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      result[fullKey] = value;
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenDict(value as Record<string, unknown>, fullKey));
    }
  }
  return result;
}

interface HistoryEntry {
  file: string;
  line: number;
}

const dictionaries = { zh: flattenDict(zh), en: flattenDict(en) };

function ClewWorkbench({ ctx }: { ctx: DshClientContext }) {
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const [preferred, setPreferred] = useState<UiLanguage | null>(null);
  const language: UiLanguage =
    preferred ?? (ctx.locale.getSnapshot().active.toLowerCase().startsWith('zh') ? 'zh' : 'en');
  const t = useCallback(
    (key: string) => dictionaries[language][key] ?? dictionaries.en[key] ?? key,
    [language],
  );
  const [showHelp, setShowHelp] = useState(false);
  const [savingLanguage, setSavingLanguage] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void callClewRpc<{ language: UiLanguage | null }>('language/get', {}, controller.signal).then(
      (res) => {
        if (res.ok && !controller.signal.aborted)
          setPreferred((previous) => previous ?? res.value.language);
      },
    );
    return () => controller.abort();
  }, []);
  async function switchLanguage() {
    const next = language === 'zh' ? 'en' : 'zh';
    setPreferred(next);
    setSavingLanguage(true);
    const result = await callClewRpc('language/set', { language: next });
    setSavingLanguage(false);
    if (!result.ok) setErrorBanner(dictionaries[next]['ui.saveFailed']!);
  }
  const [localeRev, setLocaleRev] = useState(() => ctx.locale.getSnapshot().revision);
  const [repos, setRepos] = useState<RepoRecord[]>([]);
  const [activeRepoId, setActiveRepoId] = useState<string | null>(null);
  const [tree, setTree] = useState<FileTreeNode | null>(null);
  const [overview, setOverview] = useState<RepoOverview | null>(null);

  const [tabs, setTabs] = useState<OpenTabState[]>([]);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [focusedLine, setFocusedLine] = useState<number | null>(null);
  const [selectedRange, setSelectedRange] = useState<SourceSelection | null>(null);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [trail, setTrail] = useState<ExplorationStep[]>([]);
  const [savedPaths, setSavedPaths] = useState<ReadingPathRecord[]>([]);

  const [modelRoute, setModelRoute] = useState<ModelRoute>();
  const [pending, setPending] = useState<PendingAnswer | null>(null);
  const [library, showLibrary] = useState(false);
  const [entry, setEntry] = useState<{ index: number; id: string }>();
  const [processTrace, setProcessTrace] = useState<TraceGraph | null>(null);
  const [draftPrompt, setDraftPrompt] = useState<{ text: string } | null>(null);
  const [trace, setTrace] = useState<TraceGraph | null>(null);
  const [rightTab, setRightTab] = useState<RightTab>('qa');
  const [qaHistory, setQaHistory] = useState<QaExchange[]>([]);

  const drafts = useRef(new Map<string, Notebook>());
  const [bookOpen, showBook] = useState(false);
  const [noteFocus, setNoteFocus] = useState<{ id: string } | null>(null);
  const [annotations, setAnnotations] = useState<AnnotationRecord[]>([]);
  const [draftAnnRange, setDraftAnnRange] = useState<{
    file: string;
    startLine: number;
    endLine: number;
  } | null>(null);
  const [references, setReferences] = useState<ReferenceHit[]>([]);
  const [activeRefSymbol, setActiveRefSymbol] = useState<string | null>(null);

  const [background, setBackground] = useState<JobState | null>(null);
  const [activeJob, setActiveJob] = useState<JobState | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const journal = useJournal(activeRepoId, setErrorBanner);
  const conversations = useMemo(
    () =>
      [
        ...new Map(
          [...journal.chats, ...qaHistory]
            .filter((item) => item.trace.repoId === activeRepoId)
            .map((item) => [item.id, item]),
        ).values(),
      ].slice(-20),
    [journal.chats, qaHistory, activeRepoId],
  );
  const reading = useReading(activeRepoId, setErrorBanner);
  const [atlasMounted, mountAtlas] = useState(false);
  const [viewMode, setViewMode] = useState<CenterViewMode>('code');
  const {
    root,
    leftOpen,
    rightOpen,
    leftWidth,
    rightWidth,
    overlay,
    toggle,
    showRight,
    dismiss,
    setWidth,
  } = usePanels();
  const [theme, setTheme] = useState<UiTheme | null>(null);
  const [savingTheme, setSavingTheme] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    void callClewRpc<{ theme: UiTheme }>('theme/get', {}, abort.signal).then((res) => {
      if (res.ok && !abort.signal.aborted) setTheme((prev) => prev ?? res.value.theme);
    });
    return () => abort.abort();
  }, []);
  async function chooseTheme(next: UiTheme) {
    setTheme(next);
    setSavingTheme(true);
    const result = await callClewRpc('theme/set', { theme: next });
    setSavingTheme(false);
    if (!result.ok) setErrorBanner(t('ui.theme.failed'));
  }
  const dragRef = useRef<{ side: 'left' | 'right'; startX: number; startW: number } | null>(null);

  const [showImportModal, setShowImportModal] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [peekCandidates, setPeekCandidates] = useState<DefinitionCandidate[] | null>(null);
  const [peekData, setPeekData] = useState<SymbolPeekResult | null>(null);
  const [splitCompareFile, setSplitCompareFile] = useState<string | null>(null);
  const [fileStatuses, setFileStatuses] = useState<Record<string, ReadingStatus>>({});
  const [lineCommits, setLineCommits] = useState<LineCommitInfo[]>([]);

  useEffect(() => {
    return ctx.locale.subscribe(() => {
      setLocaleRev(ctx.locale.getSnapshot().revision);
    });
  }, [ctx]);

  const tour = useMemo(() => repositoryGuide(overview, tree), [overview, tree]);
  const chain = useMemo<ReadingStop[]>(
    () =>
      processTrace?.logicSteps.flatMap((step) => {
        const n = processTrace.nodes.find((n) => n.id === step.nodeId);
        return n
          ? [{ file: n.file, line: step.line, kind: 'definition' as const, symbolName: step.title }]
          : [];
      }) ?? [],
    [processTrace],
  );
  const [guideMode, setGuideMode] = useState<'repo' | 'calls' | null>(null);
  const [guideStop, setGuideStop] = useState<ReadingStop | null>(null);
  const showCalls = chain.length > 0 && guideMode !== 'repo';
  const stops = showCalls ? chain : tour;
  function openStop(stop: ReadingStop) {
    setGuideStop(stop);
    showRight();
    setRightTab('guide');
    jumpToEvidence(stop.file, stop.line, stop.symbolName);
  }
  const workspaceRequest = useRef(0);
  const loadRepoWorkspace = useCallback(async (repoId: string) => {
    const request = ++workspaceRequest.current;
    // Only the overview needs a complete symbol index. Never block the file tree on it.
    void callClewRpc<{ overview: RepoOverview }>('repo/overview', { repoId }).then((res) => {
      if (request === workspaceRequest.current && res.ok) setOverview(res.value.overview);
    });
    const [treeRes, annRes, pathRes, statusRes] = await Promise.all([
      callClewRpc<{ tree: FileTreeNode }>('repo/tree', { repoId }),
      callClewRpc<{ annotations: AnnotationRecord[] }>('annotations/list', { repoId }),
      callClewRpc<{ paths: ReadingPathRecord[] }>('paths/list', { repoId }),
      callClewRpc<{ statuses: FileStatusRecord[] }>('status/list', { repoId }),
    ]);

    if (request !== workspaceRequest.current) return;
    if (treeRes.ok) setTree(treeRes.value.tree);
    if (!treeRes.ok) setErrorBanner(treeRes.error.message);
    if (annRes.ok) setAnnotations(annRes.value.annotations);
    if (pathRes.ok) setSavedPaths(pathRes.value.paths);
    if (statusRes.ok) {
      const nextMap: Record<string, ReadingStatus> = {};
      for (const item of statusRes.value.statuses) {
        nextMap[item.file] = item.status;
      }
      setFileStatuses(nextMap);
    }
  }, []);

  const refreshRepoList = useCallback(
    async (selectId?: string) => {
      const res = await callClewRpc<{ repos: RepoRecord[]; lastRead?: string }>('repo/list', {});
      if (!res.ok) {
        setErrorBanner(`${res.error.code}: ${res.error.message}`);
        return;
      }
      setRepos(res.value.repos);
      const nextId = selectId ?? res.value.lastRead ?? res.value.repos[0]?.id ?? null;
      if (nextId) {
        setActiveRepoId(nextId);
        await loadRepoWorkspace(nextId);
      }
    },
    [loadRepoWorkspace],
  );

  useEffect(() => {
    void refreshRepoList();
  }, [refreshRepoList]);

  useEffect(() => {
    const source = new EventSource('/api/clew/events');
    source.addEventListener('job_progress', (evt) => {
      try {
        const envelope = JSON.parse((evt as MessageEvent<string>).data) as { payload: JobState };
        const parsed = JobStateSchema.safeParse(envelope.payload);
        if (parsed.success && parsed.data.kind !== 'index') setActiveJob(parsed.data);
      } catch {
        // Ignore malformed SSE frame
      }
    });
    return () => {
      source.close();
    };
  }, []);

  const backgroundId = background?.jobId;
  useEffect(() => {
    if (!backgroundId || !background) return;
    const controller = new AbortController();
    void observeImport(
      background,
      (job) => {
        if (job.stage === 'ready' || job.stage === 'cancelled' || job.stage === 'failed') {
          setBackground(null);
          if (job.stage !== 'ready')
            setErrorBanner(
              job.stage === 'cancelled'
                ? t('ui.importModal.stopped')
                : importFailure(job.error ?? t('ui.stage.failed'), t),
            );
          void callClewRpc<{ repos: RepoRecord[] }>('repo/list', {}).then((res) => {
            if (res.ok) setRepos(res.value.repos);
          });
        } else setBackground(job);
      },
      controller.signal,
    );
    return () => controller.abort();
  }, [backgroundId, t]);

  const generation = useRef(0);
  const navigation = useRef(0);
  type PageData = Omit<OpenTabState, 'file' | 'pages'> & { path: string; lines: ReaderLine[] };
  const pendingPages = useRef(new Map<string, Promise<PageData | null>>());
  const analysisRequest = useRef(0);
  function resetReader() {
    showLibrary(false);
    setEntry(undefined);
    showBook(false);
    workspaceRequest.current++;
    setTree(null);
    setOverview(null);
    setRightTab('qa');
    setGuideMode(null);
    setGuideStop(null);
    analysisRequest.current++;
    setNoteFocus(null);
    setAnnotations([]);
    setDraftAnnRange(null);
    setPending(null);
    setProcessTrace(null);
    setDraftPrompt(null);
    setTabs([]);
    setActiveFile(null);
    setSplitCompareFile(null);
    setPeekData(null);
    setLineCommits([]);
    setTrace(null);
    setViewMode('code');
    mountAtlas(false);
    generation.current++;
    navigation.current++;
    setQaHistory([]);
    setReferences([]);
    setTrail([]);
    setHistory([]);
    setHistoryIndex(-1);

    setSelectedRange(null);
    setFocusedLine(null);
  }
  const loadPage = useCallback(
    async (file: string, line: number, open = false) => {
      if (!activeRepoId) return false;
      const range = readerPage(line);
      if (tabs.find((tb) => tb.file === file)?.pages[range.startLine]) return true;
      const epoch = generation.current;
      const key = JSON.stringify([epoch, activeRepoId, file, range.startLine]);
      let request = pendingPages.current.get(key);
      if (!request) {
        request = callClewRpc<PageData>('file/read', { repoId: activeRepoId, file, ...range })
          .then((res) => {
            if (res.ok) return res.value;
            if (epoch === generation.current) setErrorBanner(res.error.message);
            return null;
          })
          .finally(() => pendingPages.current.delete(key));
        pendingPages.current.set(key, request);
      }
      const data = await request;
      if (!data || generation.current !== epoch) return false;
      setTabs((prev) => {
        const tab = prev.find((tb) => tb.file === file);
        if (!tab && !open) return prev;
        const next = {
          file,
          language: data.language,
          totalLines: data.totalLines,
          outline: data.outline,
          pages: { ...tab?.pages, [range.startLine]: data.lines },
        };
        return tab ? prev.map((tb) => (tb === tab ? next : tb)) : [...prev, next];
      });
      return true;
    },
    [activeRepoId, tabs],
  );

  useEffect(() => {
    if (!overview || !activeRepoId || !activeFile) return;
    const epoch = generation.current;
    void callClewRpc<PageData>('file/read', {
      repoId: activeRepoId,
      file: activeFile,
      startLine: 1,
      endLine: 1,
    }).then((res) => {
      if (res.ok && epoch === generation.current)
        setTabs((tabs) =>
          tabs.map((tab) =>
            tab.file === activeFile ? { ...tab, outline: res.value.outline } : tab,
          ),
        );
    });
  }, [overview]);

  const openFileAt = useCallback(
    async (
      file: string,
      line = 1,
      action: ExplorationStep['action'] = 'open',
      symbolName?: string,
      pushHistory = true,
      restoreRange?: SourceSelection,
    ) => {
      if (!activeRepoId) return;
      const sequence = ++navigation.current;
      if (!(await loadPage(file, line, true)) || sequence !== navigation.current) return;

      setViewMode((v) => (v === 'map' ? 'code' : v));
      setActiveFile(file);
      setFocusedLine(line);
      setSelectedRange(restoreRange ?? { start: line, end: line });

      if (pushHistory) {
        setHistory((prev) => [...prev.slice(0, historyIndex + 1), { file, line }]);
        setHistoryIndex((idx) => idx + 1);
      }

      setTrail((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.file === file && last.line === line && last.symbolName === symbolName) {
          return prev;
        }
        return [
          ...prev.slice(-39),
          {
            id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
            file,
            line,
            symbolName,
            action,
            timestamp: new Date().toISOString(),
          },
        ];
      });
      return true;
    },
    [activeRepoId, loadPage, historyIndex],
  );

  const goBack = useCallback(() => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    const entry = history[prevIdx];
    if (!entry) return;
    setHistoryIndex(prevIdx);
    void openFileAt(entry.file, entry.line, 'open', undefined, false);
  }, [history, historyIndex, openFileAt]);

  const goForward = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    const entry = history[nextIdx];
    if (!entry) return;
    setHistoryIndex(nextIdx);
    void openFileAt(entry.file, entry.line, 'open', undefined, false);
  }, [history, historyIndex, openFileAt]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showHelp) return;
      if (
        activeRepoId &&
        (e.ctrlKey || e.metaKey) &&
        !e.shiftKey &&
        e.key.toLowerCase() === 'b' &&
        !(e.target as Element)?.closest?.(
          'input,textarea,select,[contenteditable=true],dialog,.clew-modal',
        ) &&
        !root.current?.querySelector('.clew-graph-shell[data-expanded=true]')
      ) {
        e.preventDefault();
        toggle(e.altKey ? 'right' : 'left');
        return;
      }
      if (e.key === 'F1') {
        e.preventDefault();
        setShowHelp(true);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p') {
        if (activeRepoId) {
          e.preventDefault();
          setShowPalette(true);
        }
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        if (activeRepoId) {
          e.preventDefault();
          setShowGlobalSearch(true);
        }
      } else if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        goBack();
      } else if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        goForward();
      } else if (e.key === 'Escape') {
        if (!root.current?.querySelector('.clew-modal,.clew-toolbar-menu[open]')) dismiss();
        setShowHelp(false);
        setShowPalette(false);
        setShowGlobalSearch(false);
        setShowImportModal(false);
        setShowDiagnostics(false);
        setPeekCandidates(null);
        setPeekData(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeRepoId, goBack, goForward, showHelp, root, toggle, dismiss]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      if (dragRef.current.side === 'left') {
        setWidth('left', dragRef.current.startW + dx);
      } else {
        setWidth('right', dragRef.current.startW - dx);
      }
    };
    const onMouseUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [setWidth]);

  const handleGotoDefinition = useCallback(
    async (line: number, symbolName: string) => {
      if (!activeRepoId || !activeFile) return;
      const res = await callClewRpc<DefinitionResult>('nav/definition', {
        repoId: activeRepoId,
        file: activeFile,
        line,
        symbolName,
      });
      if (!res.ok) {
        setErrorBanner(`${res.error.code}: ${res.error.message}`);
        return;
      }
      if (res.value.mode === 'not_found') {
        setErrorBanner(t('ui.reader.noDefinition') + ' ' + symbolName);
        return;
      }
      if (res.value.mode === 'jump' && res.value.candidates[0]) {
        const sym = res.value.candidates[0].symbol;
        void openFileAt(sym.file, sym.startLine, 'definition', sym.qualifiedName);
      } else {
        setPeekCandidates(res.value.candidates);
      }
    },
    [activeRepoId, activeFile, openFileAt, t],
  );

  const handlePeekSymbol = useCallback(
    async (line: number, symbolName: string) => {
      if (!activeRepoId || !activeFile) return;
      const res = await callClewRpc<{ peek: SymbolPeekResult }>('nav/peek', {
        repoId: activeRepoId,
        file: activeFile,
        line,
        symbolName,
      });
      if (!res.ok) {
        setErrorBanner(`${res.error.code}: ${res.error.message}`);
        return;
      }
      if (!res.value.peek.found) {
        setErrorBanner(t('ui.reader.noPreview') + ' ' + symbolName);
        return;
      }
      setPeekData(res.value.peek);
    },
    [activeRepoId, activeFile, t],
  );

  useEffect(() => {
    if (!activeRepoId || !activeFile || !selectedRange) {
      setLineCommits([]);
      return;
    }
    const timer = window.setTimeout(() => {
      void callClewRpc<{ commits: LineCommitInfo[] }>('git/line-context', {
        repoId: activeRepoId,
        file: activeFile,
        startLine: selectedRange.start,
        endLine: selectedRange.end,
      }).then((res) => {
        if (res.ok) setLineCommits(res.value.commits);
      });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [activeRepoId, activeFile, selectedRange]);

  const handleFindReferences = useCallback(
    async (symbolName: string) => {
      if (!activeRepoId) return;
      const res = await callClewRpc<{ references: ReferenceHit[] }>('nav/references', {
        repoId: activeRepoId,
        symbolName,
      });
      if (!res.ok) {
        setErrorBanner(`${res.error.code}: ${res.error.message}`);
        return;
      }
      setReferences(res.value.references);
      setActiveRefSymbol(symbolName);
      showRight();
      setRightTab('evidence');
    },
    [activeRepoId, showRight],
  );

  async function persistAnnotation(payload: Record<string, unknown>) {
    const epoch = generation.current;
    const res = await callClewRpc<{ annotation: AnnotationRecord }>(
      payload.id ? 'annotations/update' : 'annotations/create',
      payload,
    );
    if (epoch !== generation.current) return;
    if (!res.ok) {
      setErrorBanner(res.error.message);
      return;
    }
    void journal.sync();
    const saved = res.value.annotation;
    setAnnotations((prev) => [saved, ...prev.filter((a) => a.id !== saved.id)]);
    return saved;
  }
  function present(next: TraceGraph) {
    setGuideMode(null);
    setTrace(next);
    if (next.logicSteps.length || (next.study && next.nodes.length)) {
      setEntry(undefined);
      setProcessTrace(next);
      if (next.study) {
        if (leftOpen && !overlay) toggle('left');
        if (overlay) dismiss();
      }
      setViewMode(next.study ? 'graph' : 'split');
    } else if (next.intent === 'flow') {
      setProcessTrace(null);
      setViewMode('code');
    } else if (!processTrace) setViewMode('code');
  }
  async function handleAskQuestion(question: string) {
    if (!activeRepoId) {
      setShowImportModal(true);
      return;
    }
    if (pending) return;
    const request = ++analysisRequest.current;
    setErrorBanner(null);
    setRightTab('qa');
    showRight();
    setPending({ question, stage: 'starting', claims: [] });
    const range = selectedRange ?? { start: focusedLine ?? 1, end: focusedLine ?? 1 };
    const file = activeFile && selectedRange ? activeFile : '';
    const context = { language, modelRoute, repoId: activeRepoId, remember: true };
    const history = conversations
      .slice(-3)
      .map((q) => (q.question + '\n' + q.trace.narrative).slice(0, 1200));
    const res = await callClewRpc<{ trace: TraceGraph; historySaved?: boolean }>(
      file ? 'qa/ask' : 'trace/run',
      file
        ? {
            ...context,
            question,
            file,
            startLine: range.start,
            endLine: range.end,
            columns: range.columns,
            goal: processTrace?.goal,
            history,
          }
        : { ...context, goal: question, history },
      undefined,
      (response) =>
        readAnalysis(response, (frame) => {
          if (request !== analysisRequest.current) return;
          setPending((prev) =>
            !prev
              ? null
              : frame.type === 'claim'
                ? { ...prev, claims: [...prev.claims, frame] }
                : {
                    ...prev,
                    stage: frame.stage,
                    claims: frame.stage === 'analyzing' ? [] : prev.claims,
                  },
          );
        }),
    );
    if (request !== analysisRequest.current) return;
    setPending(null);
    if (!res.ok) {
      setErrorBanner(res.error.message);
      setDraftPrompt({ text: question });
      return;
    }
    const next = res.value.trace;
    if (res.value.historySaved === false) setErrorBanner(t('ui.chat.failed'));
    else void journal.sync();
    present(next);
    setQaHistory((prev) => [
      ...prev.slice(-19),
      { id: next.traceId, trace: next, question, file, range },
    ]);
    if (next.study) return;
    const stage = next.logicSteps[0];
    const primary = next.nodes.find((n) => n.id === stage?.nodeId);
    if (stage && primary)
      void openFileAt(primary.file, stage.line, 'trace_node', primary.qualifiedName);
    else if (!file) {
      const first = next.citations[0];
      if (first) void openFileAt(first.file, first.line, 'citation');
    }
  }

  function jumpToEvidence(file: string, line: number, symbol?: string) {
    setViewMode((v) => (v === 'graph' ? 'split' : v));
    void openFileAt(file, line, 'citation', symbol);
  }

  const activeTab = useMemo(
    () => tabs.find((tb) => tb.file === activeFile) ?? null,
    [tabs, activeFile],
  );

  const readerHighlights = useMemo<CodeHighlightBand[]>(() => {
    if (!activeFile) return [];
    const bands: CodeHighlightBand[] = [];
    if (trace) {
      for (const c of trace.citations)
        if (c.file === activeFile)
          bands.push({ startLine: c.line, endLine: c.line, kind: 'citation' });
      for (const n of trace.nodes) {
        if (n.file === activeFile) {
          bands.push({ startLine: n.startLine, endLine: n.endLine, kind: 'trace' });
        }
      }
    }
    return bands;
  }, [activeFile, trace]);

  return (
    <div
      lang={language === 'zh' ? 'zh-CN' : 'en'}
      ref={root}
      style={
        {
          '--clew-reading-size': reading.size + 'px',
          '--clew-row-height': reading.rowHeight + 'px',
        } as React.CSSProperties
      }
      data-theme={theme ?? 'host'}
      className="clew-root"
      data-clew-locale-rev={localeRev}
      data-testid="clew-workbench"
    >
      {activeRepoId && (
        <Book
          drafts={drafts.current}
          key={activeRepoId}
          repoId={activeRepoId}
          visible={bookOpen}
          close={() => showBook(false)}
          trace={
            processTrace ??
            conversations.findLast((item) => item.trace.logicSteps.length)?.trace ??
            null
          }
          t={t}
          place={
            activeFile && (selectedRange || focusedLine)
              ? {
                  file: activeFile,
                  start: selectedRange?.start ?? focusedLine!,
                  end: selectedRange?.end ?? focusedLine!,
                }
              : undefined
          }
          jump={({ file, start, end }) => {
            setViewMode('code');
            void openFileAt(file, start, 'citation', undefined, true, { start, end });
          }}
        />
      )}
      <TopBar
        openLibrary={
          journal.chats.some((c) => c.trace.repoId === activeRepoId && c.trace.logicSteps.length)
            ? () => showLibrary(true)
            : undefined
        }
        openBook={() => showBook(true)}
        readingSize={reading.size}
        savingSize={reading.busy}
        onSize={reading.changeSize}
        theme={theme ?? 'host'}
        onTheme={(next) => void chooseTheme(next)}
        savingTheme={savingTheme}
        language={language}
        onLanguage={() => void switchLanguage()}
        savingLanguage={savingLanguage}
        onHelp={() => setShowHelp(true)}
        leftOpen={leftOpen}
        rightOpen={rightOpen}
        t={t}
        repos={repos}
        activeRepoId={activeRepoId}
        onSelectRepo={(id) => {
          setActiveRepoId(id);
          resetReader();
          void loadRepoWorkspace(id);
        }}
        onOpenImport={() => setShowImportModal(true)}
        activeJob={background ?? activeJob}
        onCancelJob={(jobId) => {
          void callClewRpc('jobs/cancel', { jobId });
        }}
        onOpenPalette={() => setShowPalette(true)}
        onOpenGlobalSearch={() => setShowGlobalSearch(true)}
        viewMode={viewMode}
        onChangeViewMode={(mode) => {
          if (mode === 'map') mountAtlas(true);
          setViewMode(mode);
        }}
        onToggleLeftRail={() => toggle('left')}
        onToggleRightDrawer={() => toggle('right')}
      />

      {errorBanner && (
        <div className="clew-error-banner" role="alert">
          <span>{errorBanner}</span>
          <button
            type="button"
            aria-label={t('ui.help.close')}
            className="clew-text-btn"
            onClick={() => setErrorBanner(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="clew-workbench-body" data-overlay={overlay}>
        {activeRepoId && overlay && (leftOpen || rightOpen) && (
          <button
            className="clew-panel-scrim"
            aria-label={t('ui.help.close')}
            onClick={dismiss}
            type="button"
          />
        )}
        {activeRepoId && (
          <>
            <div
              className="clew-side clew-side-left"
              id="clew-side-left"
              hidden={!leftOpen}
              style={{ width: leftWidth, height: '100%', flexShrink: 0 }}
            >
              <LeftRail
                t={t}
                tree={tree}
                overview={overview}
                activeFile={activeFile}
                fileStatuses={fileStatuses}
                onOpenFile={(f, ln, act, sym) => {
                  dismiss();
                  setViewMode((v) => (v === 'graph' ? 'split' : v));
                  void openFileAt(f, ln ?? reading.lineFor(f), act ?? 'open', sym);
                }}
                trail={trail}
                savedPaths={savedPaths}
                onSavePath={(title) => {
                  if (!activeRepoId) return;
                  void callClewRpc<{ path: ReadingPathRecord }>('paths/save', {
                    repoId: activeRepoId,
                    title,
                    steps: trail,
                  }).then((res) => {
                    if (res.ok) setSavedPaths((prev) => [res.value.path, ...prev]);
                  });
                }}
                onLoadPath={(sp) => {
                  setTrail(sp.steps);
                  if (sp.steps[0]) {
                    void openFileAt(
                      sp.steps[0].file,
                      sp.steps[0].line,
                      'open',
                      sp.steps[0].symbolName,
                    );
                  }
                }}
                onDeletePath={(id) => {
                  void callClewRpc('paths/delete', { id }).then(() => {
                    setSavedPaths((prev) => prev.filter((p) => p.id !== id));
                  });
                }}
                onTraceFromTrail={() => {
                  const syms = trail
                    .map((s) => s.symbolName)
                    .filter(Boolean)
                    .slice(0, 4)
                    .join(' ');
                  if (syms) {
                    showRight();
                    setRightTab('qa');
                    setDraftPrompt({ text: t('ui.qa.flowPrompt') + syms });
                  }
                }}
                onClearTrail={() => setTrail([])}
              />
            </div>
            <div
              className="clew-resizer"
              hidden={overlay || !leftOpen}
              onDoubleClick={() => toggle('left')}
              title={t('ui.resizeHint')}
              onMouseDown={(e) => {
                dragRef.current = { side: 'left', startX: e.clientX, startW: leftWidth };
              }}
            />
          </>
        )}

        <main className="clew-center-pane">
          {viewMode === 'code' && !activeFile && journal.latest && (
            <button className="clew-resume-study" onClick={() => present(journal.latest!.trace)}>
              <strong>{t('ui.study.resume')} →</strong>
              <span>{journal.latest.question}</span>
              <small>
                {journal.latest.checkpoint!.marks.filter((m) => m === 'read').length}/
                {journal.latest.trace.logicSteps.length}
              </small>
            </button>
          )}
          {!activeRepoId && (
            <div className="clew-welcome">
              <ClewBrandMark size={88} />
              <h1>{t('panel.tagline')}</h1>
              <p>{t('ui.emptyRepoHint')}</p>
              <div className="clew-btn-row">
                <button
                  className="clew-btn clew-btn-primary"
                  type="button"
                  onClick={() => setShowImportModal(true)}
                >
                  {t('ui.importRepo')}
                </button>
                <button className="clew-btn" type="button" onClick={() => setShowHelp(true)}>
                  {t('ui.help.title')}
                </button>
              </div>
            </div>
          )}
          {activeRepoId && (viewMode === 'split' || viewMode === 'graph') && (
            <div className={viewMode === 'graph' ? 'clew-center-full' : 'clew-center-top'}>
              <TraceGraphCanvas
                ask={(text) => {
                  setSelectedRange(null);
                  setRightTab('qa');
                  showRight();
                  setDraftPrompt({ text });
                }}
                t={t}
                checkpoint={
                  journal.chats.find((c) => c.trace.traceId === processTrace?.traceId)?.checkpoint
                }
                save={
                  processTrace &&
                  journal.chats.some((c) => c.trace.traceId === processTrace.traceId)
                    ? (active, mark) => {
                        setEntry((prev) => (prev ? { ...prev, index: active } : prev));
                        journal.checkpoint({ traceId: processTrace.traceId, active, mark });
                      }
                    : undefined
                }
                stale={
                  !!processTrace?.snapshotSha &&
                  processTrace.snapshotSha !== repos.find((r) => r.id === activeRepoId)?.git.headSha
                }
                askLine={async (text, { node, line }) => {
                  if (!(await openFileAt(node.file, line, 'citation', node.qualifiedName))) return;
                  setViewMode('split');
                  setRightTab('qa');
                  showRight();
                  setDraftPrompt({ text });
                }}
                trace={processTrace}
                initialStep={entry?.index}
                key={JSON.stringify([processTrace?.traceId, entry?.id])}
                onJump={(file, line, symbol, start, end) => {
                  setViewMode('split');
                  void openFileAt(
                    file,
                    line,
                    'trace_node',
                    symbol,
                    true,
                    end - start < 1000 ? { start, end } : undefined,
                  );
                }}
                isLoading={!!pending}
              />
            </div>
          )}

          {activeRepoId && atlasMounted && (
            <div className="clew-center-full" hidden={viewMode !== 'map'}>
              <ArchitectureMap
                key={activeRepoId + ':' + generation.current}
                repoId={activeRepoId}
                t={t}
                ask={async (text, source) => {
                  if (source) {
                    if (!(await openFileAt(source.file, source.line, 'open'))) return;
                  } else setSelectedRange(null);
                  setRightTab('qa');
                  showRight();
                  setDraftPrompt({ text });
                }}
                onJump={(file, line) => void openFileAt(file, line, 'open')}
              />
            </div>
          )}

          {activeRepoId && (viewMode === 'split' || viewMode === 'code') && (
            <div className={viewMode === 'code' ? 'clew-center-full' : 'clew-center-bottom'}>
              <CodeReader
                saveLine={async (line, body, id) =>
                  !!(await persistAnnotation(
                    id
                      ? { id, body }
                      : {
                          repoId: activeRepoId,
                          file: activeFile,
                          startLine: line,
                          endLine: line,
                          body,
                          tags: ['inline'],
                        },
                  ))
                }
                rowHeight={reading.rowHeight}
                resume={reading.resume}
                remember={reading.remember}
                onStartGuide={stops.length ? () => openStop(stops[0]!) : undefined}
                t={t}
                tabs={tabs}
                activeTab={activeTab}
                focusedLine={focusedLine}
                highlights={readerHighlights}
                onOpenNote={(id) => {
                  showRight();
                  setRightTab('annotations');
                  setNoteFocus({ id });
                }}
                annotations={annotations}
                canBack={historyIndex > 0}
                canForward={historyIndex < history.length - 1}
                onLoadPage={(file, line) => {
                  void loadPage(file, line);
                }}
                onSelectTab={(file) => {
                  void openFileAt(file, reading.lineFor(file));
                }}
                onCloseTab={(file) => {
                  setTabs((prev) => {
                    const remaining = prev.filter((tb) => tb.file !== file);
                    if (activeFile === file) {
                      setActiveFile(remaining[0]?.file ?? null);
                      setSelectedRange(null);
                      setFocusedLine(remaining[0] ? reading.lineFor(remaining[0].file) : null);
                    }
                    if (splitCompareFile === file) {
                      setSplitCompareFile(null);
                    }
                    return remaining;
                  });
                }}
                onBack={goBack}
                onForward={goForward}
                onSelectLineRange={(range) => {
                  setFocusedLine(null);
                  if (activeFile) reading.remember(activeFile, range.start);
                  setSelectedRange(range);
                }}
                selectedRange={selectedRange}

                onAskCustom={() => {
                  showRight();
                  setRightTab('qa');
                  requestAnimationFrame(() => composerRef.current?.focus());
                }}
                onAnnotate={(start, end) => {
                  if (!activeFile) return;
                  setDraftAnnRange({ file: activeFile, startLine: start, endLine: end });
                  showRight();
                  setRightTab('annotations');
                }}
                onGotoDefinition={(line, sym) => void handleGotoDefinition(line, sym)}
                onPeekSymbol={(line, sym) => void handlePeekSymbol(line, sym)}
                peekData={peekData}
                onClosePeek={() => setPeekData(null)}
                onJumpToFileLine={(file, line, sym) =>
                  void openFileAt(file, line, 'definition', sym)
                }
                onFindReferences={(sym) => void handleFindReferences(sym)}
                onPinToTrail={(line, sym) => {
                  if (!activeFile) return;
                  void openFileAt(activeFile, line, 'open', sym, false);
                }}
                splitCompareFile={splitCompareFile}
                onChangeSplitCompareFile={setSplitCompareFile}
                fileStatuses={fileStatuses}
                onChangeFileStatus={(file, status) => {
                  if (!activeRepoId) return;
                  setFileStatuses((prev) => ({ ...prev, [file]: status }));
                  void callClewRpc('status/set', { repoId: activeRepoId, file, status });
                }}
              />
            </div>
          )}
        </main>

        {activeRepoId && (
          <>
            <div
              className="clew-resizer"
              hidden={overlay || !rightOpen}
              onDoubleClick={() => toggle('right')}
              title={t('ui.resizeHint')}
              onMouseDown={(e) => {
                dragRef.current = { side: 'right', startX: e.clientX, startW: rightWidth };
              }}
            />
            <div
              className="clew-side clew-side-right"
              id="clew-side-right"
              hidden={!rightOpen}
              style={{ width: rightWidth, height: '100%', flexShrink: 0 }}
            >
              <RightDrawer
                guide={{
                  stops,
                  calls: showCalls,
                  activeFile,
                  line: selectedRange?.start,
                  currentStop: guideStop,
                  open: openStop,
                  onSwitch:
                    chain.length && tour.length
                      ? () => setGuideMode(showCalls ? 'repo' : 'calls')
                      : undefined,
                }}
                composerRef={composerRef}
                modelRoute={modelRoute}
                onModelChange={setModelRoute}
                key={activeRepoId}
                context={
                  activeFile && selectedRange
                    ? activeFile + ':' + selectionLabel(selectedRange ?? { start: 1, end: 1 })
                    : t('ui.qa.repository')
                }
                onRestore={(item) => {
                  present(item.trace);
                  if (!item.file) return;
                  void openFileAt(
                    item.file,
                    item.range.start,
                    'citation',
                    undefined,
                    true,
                    item.range,
                  );
                }}
                t={t}
                activeTab={rightTab}
                onTabChange={setRightTab}
                trace={trace}
                pending={pending}
                draftPrompt={draftPrompt}
                clearDraft={() => setDraftPrompt(null)}
                clearContext={selectedRange ? () => setSelectedRange(null) : undefined}
                saveNote={async (note) => {
                  await persistAnnotation({
                    repoId: activeRepoId,
                    file: note.file,
                    startLine: note.line,
                    endLine: note.line,
                    body: note.text,
                    tags: ['AI'],
                  });
                }}
                qaHistory={conversations}
                activity={{
                  notices: journal.notices,
                  ack: (ids) => journal.sync('read', ids),
                  clear: async () => {
                    if (!(await journal.sync('clear'))) return false;
                    setQaHistory([]);
                    setTrace(null);
                    setProcessTrace(null);
                    setViewMode('code');
                    return true;
                  },
                  open: (n) => {
                    const chat = conversations.find((c) => c.id === n.target);
                    if (chat) {
                      present(chat.trace);
                      return;
                    }
                    const note = annotations.find((a) => a.id === n.target);
                    if (note) {
                      setRightTab('annotations');
                      setNoteFocus({ id: note.id });
                      jumpToEvidence(note.file, note.startLine);
                      return;
                    }
                    setErrorBanner(t('ui.chat.expired'));
                  },
                }}

                onSubmitQuestion={(q) => void handleAskQuestion(q)}
                onOpenCitation={(file, line, sym) => {
                  dismiss();
                  jumpToEvidence(file, line, sym);
                }}
                notes={{
                  annotations,
                  file: activeFile,
                  focus: noteFocus,
                  draftAnnotationRange: draftAnnRange,
                  onCreateAnnotation: async (body, title) => {
                    if (!activeRepoId || !draftAnnRange) return false;
                    const saved = await persistAnnotation({
                      repoId: activeRepoId,
                      ...draftAnnRange,
                      body,
                      title,
                    });
                    if (!saved) return false;
                    setDraftAnnRange((prev) => (prev === draftAnnRange ? null : prev));
                    setNoteFocus({ id: saved.id });
                    return true;
                  },
                  onCancelDraftAnnotation: () => setDraftAnnRange(null),
                  onUpdateAnnotation: async (id, patch) =>
                    !!(await persistAnnotation({ id, ...patch })),
                  onDeleteAnnotation: async (id) => {
                    const epoch = generation.current;
                    const res = await callClewRpc('annotations/delete', { id });
                    if (epoch !== generation.current) return;
                    if (!res.ok) {
                      setErrorBanner(res.error.message);
                      return;
                    }
                    setAnnotations((prev) => prev.filter((a) => a.id !== id));
                  },
                  onRevalidateAnnotations: async () => {
                    if (!activeRepoId || !activeFile) return;
                    const epoch = generation.current;
                    const res = await callClewRpc<{ annotations: AnnotationRecord[] }>(
                      'annotations/revalidate',
                      { repoId: activeRepoId, file: activeFile },
                    );
                    if (epoch !== generation.current) return;
                    if (!res.ok) {
                      setErrorBanner(res.error.message);
                      return;
                    }
                    const map = new Map(res.value.annotations.map((a) => [a.id, a]));
                    setAnnotations((prev) => prev.map((a) => map.get(a.id) ?? a));
                  },
                }}
                references={references}
                activeReferenceSymbol={activeRefSymbol}
                lineCommits={lineCommits}
              />
            </div>
          </>
        )}
      </div>

      {showImportModal && (
        <ImportRepoModal
          t={t}
          onClose={() => setShowImportModal(false)}
          onImported={(job) => {
            resetReader();
            setErrorBanner(null);
            if (job.stage !== 'ready') setBackground(job);
            void refreshRepoList(job.repoId);
          }}
        />
      )}

      {library && activeRepoId && (
        <StudyLibrary
          items={journal.chats.filter((c) => c.trace.repoId === activeRepoId)}
          t={t}
          close={() => showLibrary(false)}
          choose={(item, index) => {
            showLibrary(false);
            present(item.trace);
            setSelectedRange(null);
            setViewMode('graph');
            setEntry({ index, id: crypto.randomUUID() });
            journal.checkpoint({ traceId: item.trace.traceId, active: index });
          }}
        />
      )}
      {showPalette && activeRepoId && (
        <CommandPaletteModal
          t={t}
          repoId={activeRepoId}
          onClose={() => setShowPalette(false)}
          onSelect={(f, ln, sym) => void openFileAt(f, ln ?? 1, 'search', sym)}
        />
      )}

      {showGlobalSearch && activeRepoId && (
        <GlobalSearchModal
          t={t}
          repoId={activeRepoId}
          onClose={() => setShowGlobalSearch(false)}
          onSelect={(f, ln) => void openFileAt(f, ln, 'search')}
        />
      )}

      {peekCandidates && (
        <PeekModal
          t={t}
          candidates={peekCandidates}
          onClose={() => setPeekCandidates(null)}
          onSelect={(cand) =>
            void openFileAt(
              cand.symbol.file,
              cand.symbol.startLine,
              'definition',
              cand.symbol.qualifiedName,
            )
          }
        />
      )}

      {showHelp && (
        <HelpDialog
          t={t}
          onClose={() => setShowHelp(false)}
          onDiagnostics={() => {
            setShowHelp(false);
            setShowDiagnostics(true);
          }}
        />
      )}
      {showDiagnostics && <DiagnosticsModal t={t} onClose={() => setShowDiagnostics(false)} />}
    </div>
  );
}

export const inject = ['locale', 'slots', 'connection'];

export function apply(ctx: DshClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, dictionaries), 'clew:locale');
  const t = ctx.locale.bind(NS);

  ctx.effect(() => {
    const styleEl = document.createElement('style');
    styleEl.setAttribute('data-clew-styles', 'true');
    styleEl.textContent = CLEW_SCOPED_CSS;
    document.head.appendChild(styleEl);
    return () => {
      styleEl.remove();
    };
  }, 'clew:styles');

  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 20,
        label: () => t('panel.label'),
        locale: NS,
      },
      ({ size }: { size?: number }) => <ClewBrandMark size={size ?? 18} />,
    ),
  );

  ctx.slots.inject('main', () =>
    ctx.slots.register(
      {
        name: 'main',
        key: PANEL_ID,
        locale: NS,
      },
      () => <ClewWorkbench ctx={ctx} />,
    ),
  );
}
