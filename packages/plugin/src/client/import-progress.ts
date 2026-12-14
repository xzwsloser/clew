import { JobStateSchema, type JobState } from '@clew/shared/contracts';
import { callClewRpc } from './api.js';

export function stageLabel(job: JobState, t: (key: string) => string) {
  const stage = t('ui.stage.' + job.stage);
  const progress = job.total
    ? ' ' + job.processed + ' / ' + job.total
    : job.processed
      ? ' ' + job.processed
      : '';
  const attempt =
    job.attempt && job.attempt > 1 && ['downloading', 'receiving', 'retrying'].includes(job.stage)
      ? ' · ' + t('ui.importModal.attempt') + ' ' + job.attempt + '/3'
      : '';
  return stage + progress + attempt;
}
export function importFailure(message: string, t: (key: string) => string) {
  return ['GIT_ACCESS', 'GIT_NETWORK', 'IMPORT_BUSY'].includes(message)
    ? t('ui.importModal.' + message)
    : message;
}
export async function observeImport(
  job: JobState,
  onState: (state: JobState) => void,
  signal: AbortSignal,
) {
  let current = job;
  let failures = 0;
  while (!signal.aborted) {
    onState(current);
    if (['ready', 'cancelled', 'failed'].includes(current.stage)) return;
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (signal.aborted) return;
    const res = await callClewRpc<{ job: JobState }>('jobs/get', { jobId: job.jobId }, signal);
    if (signal.aborted) return;
    if (!res.ok) {
      if (
        (res.error.code === 'CLEW_TRANSPORT_ERROR' || res.error.code.startsWith('HTTP_5')) &&
        ++failures < 3
      )
        continue;
      onState({ ...current, stage: 'failed', error: res.error.message });
      return;
    }
    const parsed = JobStateSchema.safeParse(res.value.job);
    if (!parsed.success || parsed.data.jobId !== job.jobId) {
      onState({ ...current, stage: 'failed', error: 'Invalid job state' });
      return;
    }
    failures = 0;
    current = parsed.data;
  }
}
