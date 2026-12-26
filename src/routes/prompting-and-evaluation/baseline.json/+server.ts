import type { RequestHandler } from './$types';
import prompts from '#lib/local-assistant/prompts.json' with { type: 'json' };
import { examples, instruction, total, type Reply } from '#lib/local-assistant/routing.ts';

export const prerender = true;
function score(rows: Reply[]) {
	return {
		correctLesson: total(rows, 'route'),
		correctFormat: total(rows, 'format'),
		exact: total(rows, 'exact')
	};
}
export const GET: RequestHandler = () =>
	Response.json({
		model: 'HuggingFaceTB/SmolLM2-135M-Instruct',
		revision: '12fd25f77366fa6b3b4b768ec3050bf629380bac',
		settings:
			'Bfloat16, model chat template, greedy decoding, 32 new tokens including the end marker.',
		protocol:
			'Item 0 is an unscored demonstration. Score only the other 15. The bare question does not ask for routing. The five examples alternate user and assistant messages after the system instruction.',
		instruction: score(instruction),
		examples: score(examples),
		...prompts
	});
