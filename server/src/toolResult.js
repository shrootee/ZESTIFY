import { ToolCallError } from './errors.js';

function isFailedEnvelope(payload) {
  return payload != null && typeof payload === 'object' && payload.success === false && payload.error != null;
}

/**
 * Reads machine-readable data from an MCP CallToolResult as documented by
 * Swiggy ("Read tool results"): prefer structuredContent, fall back to the
 * JSON envelope in the first text content block, and throw on failed calls.
 */
export function readToolData(result) {
  const structured = result?.structuredContent;
  const textBlock = result?.content?.find((block) => block.type === 'text');
  const text = textBlock?.type === 'text' ? textBlock.text : undefined;

  let envelope;
  try {
    envelope = text ? JSON.parse(text) : undefined;
  } catch {
    // Prose summary, not machine-readable.
  }

  if (result?.isError || isFailedEnvelope(structured) || isFailedEnvelope(envelope)) {
    const error = (isFailedEnvelope(structured) ? structured.error : undefined) ??
      (isFailedEnvelope(envelope) ? envelope.error : undefined);
    const message =
      (error && typeof error === 'object' ? error.message : undefined) ??
      (typeof error === 'string' ? error : undefined) ??
      text ??
      'Swiggy tool call failed';
    const reportId =
      (error && typeof error === 'object' ? error.reportId : undefined) ??
      (isFailedEnvelope(structured) ? structured.reportId : undefined) ??
      (isFailedEnvelope(envelope) ? envelope.reportId : undefined);
    const reportHint =
      (error && typeof error === 'object' ? error.reportHint : undefined) ??
      (isFailedEnvelope(structured) ? structured.reportHint : undefined) ??
      (isFailedEnvelope(envelope) ? envelope.reportHint : undefined);
    throw new ToolCallError(message, { reportId, reportHint, raw: error });
  }

  if (structured != null && typeof structured === 'object' && Object.keys(structured).length > 0) {
    return structured;
  }

  if (envelope != null && typeof envelope === 'object') {
    const { success, message, data, ...siblings } = envelope;
    if (data === undefined) return siblings;
    if (data != null && typeof data === 'object' && !Array.isArray(data)) {
      return { ...siblings, ...data };
    }
    return data;
  }

  throw new ToolCallError('Swiggy tool result contained no machine-readable payload.');
}
