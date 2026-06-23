export function extractApiError(error: unknown): string {
  if (error == null) return 'Unknown error';
  if (error instanceof Error) return error.message;
  if (typeof error === 'object') {
    const data = (error as { data?: unknown }).data;
    if (data && typeof data === 'object' && 'error' in data) {
      const msg = (data as { error?: unknown }).error;
      if (typeof msg === 'string') return msg;
    }
    const status = (error as { status?: unknown }).status;
    if (status != null) return `Request failed (${String(status)})`;
  }
  return String(error);
}
