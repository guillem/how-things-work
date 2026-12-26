import type { RequestHandler } from './$types';
import data from '../recordings.json' with { type: 'json' };

// A static export of the messages and the file tests, including wrong answers.
export const prerender = true;
export const GET: RequestHandler = () =>
	new Response(JSON.stringify(data, null, 2) + '\n', {
		headers: { 'Content-Type': 'application/json; charset=utf-8' }
	});
