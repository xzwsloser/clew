import { expect, it } from 'vitest';
import { gitProgress, retryable } from '../src/host/services/git-transfer.js';
import { JobQueueService } from '../src/host/services/job-queue.js';
import { ClewEventBus } from '../src/host/services/event-bus.js';

it('uses real Git object counts and only retries transient transport failures', () => {
  expect(gitProgress('Receiving objects:  47% (123/260), 3.12 MiB')).toEqual([123, 260]);
  expect(gitProgress('Resolving deltas: 100% (2/2)')).toBeNull();
  expect(retryable('error: RPC failed; curl 56 Recv failure: Connection reset by peer')).toBe(true);
  expect(retryable('fatal: early EOF')).toBe(true);
  expect(retryable('fatal: Authentication failed')).toBe(false);
});
it('does not resurrect cancelled jobs when late progress arrives', async () => {
  const queue = new JobQueueService(new ClewEventBus());
  let id = '';
  await expect(
    queue.runJob('repo', 'index', async ({ jobId, update }) => {
      id = jobId;
      queue.cancelJob(id);
      update('parsing', 5, 10);
    }),
  ).rejects.toThrow();
  expect(queue.getJob(id)?.stage).toBe('cancelled');
});
