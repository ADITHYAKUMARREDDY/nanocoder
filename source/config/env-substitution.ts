import {notifyError} from '@/utils/message-queue-core';

const NAME = /^[A-Z_][A-Z0-9_]*/;

function findBalancedEnd(str: string, openIndex: number): number {
	let depth = 0;
	for (let i = openIndex; i < str.length; i++) {
		if (str[i] === '{') depth++;
		else if (str[i] === '}') {
			depth--;
			if (depth === 0) return i;
		}
	}
	return -1;
}

function resolveName(
	varName: string,
	defaultValue: string | undefined,
	expandDefault: (value: string) => string,
): string {
	const envValue = process.env[varName];

	// Like the shell's `${VAR:-default}`, the default applies when VAR is
	// unset or empty. Bare `$VAR` and `${VAR}` keep an empty value.
	if (defaultValue !== undefined && !envValue) {
		return expandDefault(defaultValue);
	}

	if (envValue !== undefined) {
		return envValue;
	}

	notifyError(
		`Environment variable ${varName} not found in config, using empty string`,
	);

	return '';
}

// Expand environment variable references in a string
function expandEnvVar(str: string): string {
	if (typeof str !== 'string') {
		return str;
	}

	let out = '';
	for (let i = 0; i < str.length; ) {
		if (str.startsWith('$$', i)) {
			out += '$';
			i += 2;
			continue;
		}

		if (str[i] === '$' && str[i + 1] === '{') {
			const end = findBalancedEnd(str, i + 1);
			if (end === -1) {
				out += str[i];
				i++;
				continue;
			}
			const inner = str.slice(i + 2, end);
			const nameMatch = NAME.exec(inner);
			if (!nameMatch || nameMatch.index !== 0) {
				out += str.slice(i, end + 1);
				i = end + 1;
				continue;
			}
			const varName = nameMatch[0];
			const rest = inner.slice(varName.length);
			let defaultValue: string | undefined;
			if (rest.startsWith(':-')) {
				defaultValue = rest.slice(2);
			} else if (rest.length > 0) {
				out += str.slice(i, end + 1);
				i = end + 1;
				continue;
			}
			out += resolveName(varName, defaultValue, expandEnvVar);
			i = end + 1;
			continue;
		}

		if (str[i] === '$') {
			const nameMatch = NAME.exec(str.slice(i + 1));
			if (nameMatch && nameMatch.index === 0) {
				out += resolveName(nameMatch[0], undefined, expandEnvVar);
				i += 1 + nameMatch[0].length;
				continue;
			}
		}

		out += str[i];
		i++;
	}
	return out;
}

// Recursively substitute environment variables in objects, arrays, and strings
export function substituteEnvVars<T>(value: T): T {
	if (value === null || value === undefined) {
		return value;
	}

	if (typeof value === 'string') {
		return expandEnvVar(value) as T;
	}

	if (Array.isArray(value)) {
		return value.map((item: unknown) => substituteEnvVars(item)) as T;
	}

	if (typeof value === 'object') {
		const result: Record<string, unknown> = {};
		for (const [key, val] of Object.entries(value)) {
			// Skip __proto__ to prevent prototype pollution when parsing user JSON
			if (key === '__proto__') continue;
			result[key] = substituteEnvVars(val);
		}

		return result as T;
	}

	return value;
}
