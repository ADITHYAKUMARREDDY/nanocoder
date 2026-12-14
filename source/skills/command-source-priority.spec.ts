import test from 'ava';
import {commandSourcePriority} from './bootstrap';

test('commandSourcePriority maps known command sources', t => {
	t.is(commandSourcePriority('project'), 'project');
	t.is(commandSourcePriority('personal'), 'personal');
	t.is(commandSourcePriority(undefined), 'project');
});

test('commandSourcePriority keeps built-in and unknown sources off project priority', t => {
	t.is(commandSourcePriority('built-in'), 'built-in');
	t.is(commandSourcePriority('future-source'), 'built-in');
});
