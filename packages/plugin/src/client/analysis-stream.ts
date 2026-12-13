import {
  AnalysisResultSchema,
  AnalysisUpdateSchema,
  type AnalysisUpdate,
} from '@clew/shared/contracts';
export type PendingAnswer = {
  question: string;
  stage: 'starting' | Extract<AnalysisUpdate, { type: 'stage' }>['stage'];
  claims: Extract<AnalysisUpdate, { type: 'claim' }>[];
};

export async function readAnalysis(response: Response, update: (frame: AnalysisUpdate) => void) {
  if (response.headers.get('content-type')?.includes('application/json'))
    return AnalysisResultSchema.parse(await response.json());
  if (!response.body) throw Error('Missing analysis stream');
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw Error('Incomplete analysis stream');
      buffer += value;
      let end;
      while ((end = buffer.indexOf('\n')) >= 0) {
        const frame = JSON.parse(buffer.slice(0, end));
        buffer = buffer.slice(end + 1);
        if (frame && typeof frame === 'object' && 'ok' in frame)
          return AnalysisResultSchema.parse(frame);
        const parsed = AnalysisUpdateSchema.safeParse(frame);
        if (!parsed.success) throw Error('Invalid analysis stream');
        update(parsed.data);
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}
