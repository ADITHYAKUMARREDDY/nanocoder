export type OutputFormat = 'text' | 'json' | 'stream-json';

const STREAM_CONTENT_LIMIT = 4000;

export function isMachineOutputFormat(
	format: OutputFormat | undefined,
): boolean {
	return format === 'json' || format === 'stream-json';
}

export function truncateStreamContent(content: string | null): string | null {
	if (content === null) return null;
	if (content.length <= STREAM_CONTENT_LIMIT) return content;
	return `${content.slice(0, STREAM_CONTENT_LIMIT)}…`;
}

export function emitStreamEvent(event: Record<string, unknown>): void {
	process.stdout.write(`${JSON.stringify(event)}\n`);
}
