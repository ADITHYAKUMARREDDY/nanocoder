import test from 'ava';
import {
	emitStreamEvent,
	isMachineOutputFormat,
	truncateStreamContent,
} from './stream-json';

test('isMachineOutputFormat covers json and stream-json', t => {
	t.true(isMachineOutputFormat('json'));
	t.true(isMachineOutputFormat('stream-json'));
	t.false(isMachineOutputFormat('text'));
	t.false(isMachineOutputFormat(undefined));
});

test('truncateStreamContent leaves short content unchanged', t => {
	t.is(truncateStreamContent('ok'), 'ok');
	t.is(truncateStreamContent(null), null);
});

test('truncateStreamContent caps long tool output', t => {
	const content = 'x'.repeat(4001);
	const truncated = truncateStreamContent(content);
	t.is(truncated?.length, 4001);
	t.true(truncated?.endsWith('…'));
});

test('emitStreamEvent writes one JSON object per line', t => {
	const original = process.stdout.write.bind(process.stdout);
	let buffer = '';
	process.stdout.write = ((chunk: string) => {
		buffer += chunk;
		return true;
	}) as typeof process.stdout.write;
	try {
		emitStreamEvent({type: 'session_start', sessionId: 'abc'});
	} finally {
		process.stdout.write = original;
	}
	t.is(buffer, '{"type":"session_start","sessionId":"abc"}\n');
});
