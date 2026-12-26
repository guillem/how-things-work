import type { RequestHandler } from './$types';
import plan from '../../../../scripts/data/local-assistant/questions.json' with { type: 'json' };

// Offer the actual, unsplit conversations before template encoding and shuffling.
// Deliberately leave development, demonstration and test inputs out of this file.
export const prerender = true;
export const GET: RequestHandler = () => {
	const lines = Object.entries(plan.labels).flatMap(([label, group]) =>
		group.train.flat().map((question) =>
			JSON.stringify({
				messages: [
					{ role: 'system', content: plan.system },
					{ role: 'user', content: question },
					{ role: 'assistant', content: label + ' | ' + group.tip }
				]
			})
		)
	);
	return new Response(lines.join('\n') + '\n', {
		headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' }
	});
};
