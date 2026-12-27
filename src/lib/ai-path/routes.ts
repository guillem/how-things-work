import type { TopicPath } from '../paths-parse';
import type { ExplainerSpec } from '../explainer/types';

export const pathId = 'language-models';
export const opening = 'how-chatbots-answer';

interface Selection {
	goal: string;
	steps: string[];
}

// Reuse the original scenes, URLs, simulations and controls. The scene order and
// the shorter text are checked against the live lesson specs by the model tests.
// The opening conversation is read in full on every route.
const essentials = new Map<string, Selection>([
	[
		'learning-from-data',
		{
			goal: 'Move a line through examples. How can we tell if a new prediction will be any good?',
			steps: ['examples', 'line', 'error', 'test']
		}
	],
	[
		'ngram-text-models',
		{
			goal: 'Count what follows a few letters. Then test the counter and a trained model on the same line of Shakespeare.',
			steps: ['count', 'write', 'shakespeare', 'heldout', 'limits']
		}
	],
	[
		'gradient-descent',
		{
			goal: 'Make a small change, check the penalty and find a better direction.',
			steps: ['settings', 'gradient', 'descend', 'train']
		}
	],
	[
		'neural-networks',
		{
			goal: 'Teach a network to tell two colours apart. Follow one guess forward and its correction back.',
			steps: ['neuron', 'train-neuron', 'hidden', 'forward', 'backward', 'update']
		}
	],
	[
		'embeddings',
		{
			goal: 'Compare the lists of numbers for two words. Which words end up near each other?',
			steps: ['numbers', 'map', 'sentences', 'order']
		}
	],
	[
		'language-models',
		{
			goal: 'Split a sentence into pieces, compare possible endings and find out why a reply can loop.',
			steps: ['tokens', 'next', 'scores', 'greedy', 'sample', 'base']
		}
	],
	[
		'transformers',
		{
			goal: 'When the model reads “it”, which earlier words contribute to its new list of numbers?',
			steps: ['tokens', 'qkv', 'weights', 'mix', 'stack']
		}
	],
	[
		'training-a-tiny-language-model',
		{
			goal: 'Return to Shakespeare and see how a tiny model changes with practice.',
			steps: ['predict', 'surprise', 'loop', 'samples', 'overfit']
		}
	],
	[
		'kv-cache-inference',
		{
			goal: 'Watch the same reply arrive with and without reusing earlier calculations.',
			steps: ['one-at-a-time', 'keep', 'same']
		}
	],
	[
		'model-downloads',
		{
			goal: 'Choose a file for a laptop and find out where it goes. You can try this in the browser.',
			steps: ['repo', 'match', 'preview', 'transfer', 'cache']
		}
	],
	[
		'model-files',
		{
			goal: 'Open the file. Find a token’s row of numbers and follow it into one layer.',
			steps: ['header', 'table', 'layers']
		}
	],
	[
		'weight-quantization',
		{
			goal: 'See how a shorter code saves space and what rounding loses.',
			steps: ['levels', 'error', 'cost']
		}
	],
	[
		'local-model-memory',
		{
			goal: 'Separate the memory for the model from the space reserved for the conversation.',
			steps: ['weights', 'pair', 'context']
		}
	],
	[
		'chat-templates',
		{
			goal: 'Find the extra pieces the app sends to the model. Ask “And France?” again.',
			steps: ['question', 'roles', 'ids', 'history']
		}
	],
	[
		'local-inference',
		{
			goal: 'Follow a recorded reply from loading the file to choosing the last piece.',
			steps: ['start', 'prefill', 'choose', 'decode', 'stop']
		}
	],
	[
		'prompting-and-evaluation',
		{
			goal: 'Try three ways of asking for help and test the replies on questions kept aside.',
			steps: ['job', 'examples', 'split', 'scores']
		}
	],
	[
		'fine-tuning',
		{
			goal: 'Keep the question fixed and change the model. Which answers get better?',
			steps: ['before', 'pair', 'tokens', 'train', 'choice', 'results']
		}
	],
	[
		'retrieval-augmented-generation',
		{
			goal: 'Give the model a passage from a lesson. Can you check where its answer came from?',
			steps: ['split', 'search', 'context', 'generate', 'cite']
		}
	],
	[
		'structured-output',
		{
			goal: 'Check whether a computer can read a reply and whether the reply is true.',
			steps: ['reply', 'fields', 'scores']
		}
	],
	[
		'tool-calling',
		{
			goal: 'Watch the model ask for a calculation. Who checks the request and runs it?',
			steps: ['ask', 'request', 'check', 'return', 'loop']
		}
	],
	[
		'agent-harnesses',
		{
			goal: 'Give the same model three sets of tools and permissions. Which edited file can you trust?',
			steps: ['same', 'context', 'permission', 'tests', 'trace']
		}
	]
]);

export const routes = [
	{
		id: 'essentials',
		label: 'Essentials',
		promise:
			'Follow a prediction, watch a model learn, then run one and build an assistant. Shortened lessons have their own bookmarks. Open the full maths and experiments at any step.',
		slugs: [opening, ...essentials.keys()]
	},
	{
		id: 'chat',
		label: 'Understand a chat',
		promise:
			'Ask about Japan and France. Find the model file, then see exactly which messages the app sends.',
		slugs: [opening, 'model-downloads', 'chat-templates']
	},
	{
		id: 'run',
		label: 'Run it locally',
		promise:
			'Choose a model file, check whether it fits and follow a reply on a laptop. The recorded examples work without installing anything.',
		slugs: [
			opening,
			'model-downloads',
			'model-files',
			'weight-quantization',
			'local-model-memory',
			'chat-templates',
			'local-inference'
		]
	},
	{
		id: 'change',
		label: 'Change replies',
		promise:
			'Compare examples in the prompt with practice that changes the model. Check both on questions kept aside.',
		slugs: [opening, 'prompting-and-evaluation', 'fine-tuning']
	},
	{
		id: 'assistant',
		label: 'Build an assistant',
		promise:
			'Start with a help desk. Give it reference material and tools, then decide whether you can trust a change to a file.',
		slugs: [
			opening,
			'prompting-and-evaluation',
			'retrieval-augmented-generation',
			'structured-output',
			'tool-calling',
			'agent-harnesses'
		]
	}
];

export type Route = (typeof routes)[number];

export function routeFor(id?: string | null, slug?: string) {
	return routes.find((r) => r.id === id && (!slug || r.slugs.includes(slug)));
}

export function selection(slug: string, route?: Route) {
	return route?.id === 'essentials' ? essentials.get(slug) : undefined;
}

// A shorter visit never completes a longer lesson or overwrites its bookmark.
// Whole lessons on the quick routes keep the existing catalogue progress.
export function bookmark(slug: string, route?: Route) {
	return selection(slug, route) ? 'essentials-' + slug : slug;
}

export function query(route?: Route) {
	return route ? '?route=' + route.id : '';
}

export function readingList(path: TopicPath, route?: Route): TopicPath {
	if (path.id !== pathId || !route) return path;
	const chapters = path.chapters
		.map((c) => ({ ...c, slugs: c.slugs.filter((s) => route.slugs.includes(s)) }))
		.filter((c) => c.slugs.length);
	return { ...path, chapters, promise: route.promise };
}

export function selectedSteps(spec: ExplainerSpec, route?: Route) {
	const ids = selection(spec.slug, route)?.steps;
	if (!ids) return spec.steps;
	const steps = spec.steps.filter((s) => ids.includes(s.id));
	if (steps.length !== ids.length || steps.some((s, i) => s.id !== ids[i])) {
		throw new Error(`Essentials: check selected steps for ${spec.slug}`);
	}
	return steps;
}
