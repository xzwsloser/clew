import { z } from 'zod';
import {
  SupportedLanguageSchema,
  SymbolRecordSchema,
  ImportRecordSchema,
  CallSiteRecordSchema,
  OutlineNodeSchema,
} from '@clew/shared';

export const ParseRequest = z.tuple([z.string(), z.string(), SupportedLanguageSchema]);
export const Artifacts = z.object({
  file: z.string(),
  language: SupportedLanguageSchema,
  astParsed: z.boolean(),
  lineCount: z.number().int().nonnegative(),
  symbols: z.array(SymbolRecordSchema),
  imports: z.array(ImportRecordSchema),
  callSites: z.array(CallSiteRecordSchema),
  outline: z.array(OutlineNodeSchema),
});
