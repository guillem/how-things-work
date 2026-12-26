import { example, followup, text, visible } from '#lib/local-model/replay.ts';

const start = '<|im_start|>',
	end = '<|im_end|>';
export const cue = start + 'assistant\n';
const system = 'You are a helpful AI assistant named SmolLM, trained by Hugging Face';
function wrap(role: string, content: string) {
	return start + role + '\n' + content + end + '\n';
}

/** The template of this checkpoint for a single question. Checked against llama.cpp
 * for each configuration. The recorded token IDs avoid shipping a tokenizer. */
export function assemble(country: string, brief = false, addCue = true) {
	const item = example(country);
	const question = text(item.raw.prompt);
	const instruction = brief ? 'Answer briefly.' : system;
	const header = wrap('system', instruction);
	const turn = wrap('user', question);
	const prompt = header + turn + (addCue ? cue : '');
	return { question, instruction, header, turn, prompt };
}

export function preview(country: string, chat: boolean) {
	const item = example(country);
	const trace = chat ? item.chat : item.raw;
	const result = visible(trace.sampled);
	const sentence = result.split('.')[0];
	return {
		question: text(item.raw.prompt),
		tokens: trace.prompt.length,
		answer: sentence ? sentence + '.' : '',
		first: trace.sampled[0],
		stop: trace.stop
	};
}

export function roleCost(country: string, brief: boolean) {
	const item = example(country);
	const trace = brief ? item.brief : item.chat;
	const all = trace.prompt.length;
	const user = item.raw.prompt.length;
	const cueCount = item.chat.prompt.length - item.noCue.prompt.length;
	return { all, user, other: all - user, cueCount };
}

export function inspect(country: string, special: boolean, requested: number) {
	const item = example(country);
	const ids = special ? item.chat.prompt : item.literal;
	const position = Math.min(requested, ids.length - 1);
	const id = ids[position];
	return { ids, position, id, left: Math.min(Math.max(position - 2, 0), ids.length - 5) };
}

export function withHistory(include: boolean) {
	const trace = followup(include);
	const first = example('japan');
	const prior = include
		? [
				{ role: 'User', line: text(first.raw.prompt) },
				{ role: 'Assistant', line: visible(first.chat.sampled) }
			]
		: [];
	const latest = text(trace.prompt).split('user\n').at(-1)!.split(end)[0];
	return {
		prior,
		latest,
		answer: visible(trace.sampled),
		trace,
		extra: trace.prompt.length - followup(false).prompt.length
	};
}

/** A conservative planning exercise, no context shifting or swapping in a new trace. */
export function room(include: boolean, context: number, requested: number) {
	const { trace, extra } = withHistory(include);
	const prompt = trace.prompt.length;
	const available = Math.max(0, context - prompt);
	const allowance = Math.min(available, requested);
	const sampled = trace.sampled.slice(0, allowance);
	return {
		prompt,
		// In this template the next start marker follows the system turn.
		setup: trace.prompt.indexOf(1, 1),
		extra,
		available,
		allowance,
		sampled,
		answer: visible(sampled),
		ended: sampled.at(-1) === 2,
		held: requested > available
	};
}
