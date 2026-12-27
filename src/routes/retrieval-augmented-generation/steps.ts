import type { ExplainerSpec } from '#lib/explainer/index.ts';
import { library, sourceLink } from '#lib/local-assistant/library.ts';
import {
	searchControl,
	countControl,
	evidenceControl,
	contextControl,
	value,
	cite
} from './model.ts';
export const spec: ExplainerSpec = {
	slug: 'retrieval-augmented-generation',
	title: 'Retrieval-augmented generation (RAG)',
	summary:
		'Search eight passages from real lessons, rerank the matches and see the evidence a model receives. Remove the answer, edit a number and check the citation.',
	chapters: [
		{ id: 'find', title: 'Find evidence' },
		{ id: 'read', title: 'Give it to a model' },
		{ id: 'verify', title: 'Check the reply' }
	],
	steps: [
		{
			id: 'split',
			chapter: 'find',
			scene: 'split',
			title: 'Give the model a page to read',
			body: `<p>New job for the help desk. Instead of choosing a lesson, we want a number from it. A cache <strong>slot</strong> holds the saved keys and values for one token position.</p>
<p>How much space does a 1,024-slot cache need? A program can look up the relevant text and send it with your question.</p>
<p>This is <strong>retrieval-augmented generation</strong>, or RAG. We took two excerpts from each of four lessons. Split each pair into passages. Keep a link to the original step so a reader can check it later.</p>`,
			notes: `<p>Open the eight source steps in the site. ${library.map(sourceLink).join(' · ')}.</p>
<p>These are real excerpts selected for the exercise. A real collection can have thousands of passages. Splitting in the wrong place can separate a number from the conditions that make it true.</p>`,
			controls: [
				{
					type: 'select',
					id: 'lesson',
					label: 'Source lesson',
					default: 'Memory',
					options: ['Memory', 'Bits', 'Chat', 'Files'].map((name) => ({ label: name, value: name }))
				},
				{ type: 'toggle', id: 'split', label: 'Split the excerpts', default: true }
			]
		},
		{
			id: 'search',
			chapter: 'find',
			scene: 'search',
			title: 'Search by meaning',
			essentialControls: [countControl],
			prediction: {
				question:
					'The passage we need ranks third. We keep only two. Which change could bring that passage back into consideration?',
				choices: ['Rerank those two', 'Keep one more result', 'Allow a longer reply'],
				answer: 1,
				why: 'Reranking can only reorder the shortlist. The passage must first make it through search.'
			},
			essential: `<p>Start with <strong>Before typing</strong>. A search model turns the question and each of eight passages into lists of numbers called embeddings. More similar lists score higher here.</p>
<p>M1 explains why memory can fill up before you type. It comes third. Shrink the <strong>shortlist</strong>, the passages we keep, to two. You have C2 and C1.</p>
<p><strong>Reranking</strong> means reading the shortlisted passages more closely and reordering them. Which passages could that move to first place?</p>`,
			body: `<p>Ask what might happen before you type anything. A search model turns each passage and the question into a list of 384 numbers called an <a href="../embeddings/#sentences">embedding</a>. Lists pointing in similar directions get higher scores.</p>
<p>Look for M1, the passage about reserving space before the first message. It comes third for “Before typing”. Shrink the shortlist to two. Can the next stage still find M1?</p>`,
			notes: `<p>We ran all-MiniLM-L6-v2 locally, took a mean over tokens and scaled each list to length one. Their dot product is cosine similarity, between −1 and 1. It is a clue about relevance. A value of 0.75 does not mean a 75% chance of being true. The four queries illustrate behaviours we observed, including misrankings.</p>`,
			controls: [searchControl, countControl]
		},
		{
			id: 'rerank',
			chapter: 'find',
			scene: 'rerank',
			title: 'Give each candidate a closer read',
			body: `<p>Set the shortlist to three and turn on <strong>reranking</strong>. A second model reads each question and passage as a pair. It moves M1 to the top for “Before typing”. Try a shortlist of two. It cannot rescue a missing passage.</p>
<p>Now try “Version”. F2 explains how a revision pins a download, yet reranking favours a passage about chat. The second model can make the order worse.</p>`,
			notes: `<p>We used the MS MARCO MiniLM L6 v2 cross-encoder. Each candidate requires another model evaluation. We sort its raw scores from high to low, even when they are all negative. They use a different scale from the embedding scores. The page replays the measured pairs.</p>`,
			controls: [
				searchControl,
				countControl,
				{ type: 'toggle', id: 'rerank', label: 'Rerank candidates', default: true }
			]
		},
		{
			id: 'context',
			chapter: 'read',
			scene: 'context',
			title: 'What actually reaches the model?',
			exercise: {
				goal: 'Build a prompt with the cost of the whole window in MiB. Keep it under 120 input tokens.',
				hint: 'M1 describes the whole window. Do you also need M2, the cost of one token?',
				check: ({ phase, extra }) => {
					if (phase !== 'prompt')
						return {
							ok: false,
							message:
								'These are still search results. Choose Build the prompt to see what the model receives.'
						};
					const run = extra ? value.replies.normal : value.replies.only;
					if (run.input >= 120)
						return {
							ok: false,
							message: `Both passages take ${run.input} tokens together with the question and instructions. Leave out the less relevant one.`
						};
					return {
						ok: true,
						message: `M1 keeps the needed figure in a ${run.input}-token prompt. You saved ${value.replies.normal.input - run.input} tokens by removing the per-token figure.`
					};
				}
			},
			essentialControls: [
				{
					type: 'select',
					id: 'phase',
					label: 'Follow the evidence',
					default: 'prior',
					options: [
						{ value: 'prior', label: 'Your shortlist' },
						{ value: 'fresh', label: 'Try a new question' },
						{ value: 'prompt', label: 'Build the prompt' }
					]
				},
				{
					...contextControl,
					disabled: (p) => p.phase !== 'prompt',
					help: 'Build the prompt to change the passages.'
				}
			],
			comparison: {
				changed:
					'A new question led to a new search. M1 and M2 came first for Cache size. Reranking C2 and C1 could never add M1.',
				fixed:
					'The search model and all eight source passages stayed the same. The new search could still read every passage.'
			},
			essential: `<p>Start with <strong>Your shortlist</strong>. If you kept two, M1 is missing. Shuffling C2 and C1 can’t bring it back.</p>
<p>Choose <strong>Try a new question</strong>. Now we ask about cache size and search all eight passages again. Which two come first?</p>
<p>Choose <strong>Build the prompt</strong> to send those passages with the new question. Toggle M2. Watch the input count. M1 gives MiB for the whole window. M2 gives KiB per token.</p>`,
			body: `<p>Now ask a specific question. “${value.question}” With three candidates the first two after reranking are M1 and M2. Try sending only M1, then both. Watch the size of the input.</p>
<p>The program puts the passage IDs and text before the question. M2 mentions the same digits as M1. Compare the underlined units. <strong>KiB per token</strong> and <strong>MiB for the window</strong> answer different questions.</p>`,
			notes: `<p>Qwen’s system message was “${value.system}” The user message contains each selected passage on its own line, then a blank line and the question. The input count includes the model’s own role markers.</p>`,
			controls: [contextControl]
		},
		{
			id: 'generate',
			chapter: 'read',
			scene: 'generate',
			title: 'Does the evidence guarantee an answer?',
			essential: `<p>For <strong>Cache size</strong> we searched all eight passages again and got M1, then M2. We sent the new question with M1 alone or both passages to two local models. Switch M2 on and off to compare the recorded replies.</p>
<p>SmolLM2 hit the output limit. Qwen gave the right amount but left out the passage ID. A model still writes one token at a time, even with the answer in front of it.</p>`,
			body: `<p>We sent the cache question and the selected passages to two local models. Look at their actual replies. Our small SmolLM2 ran out of tokens. Qwen gave the right amount but omitted the requested passage ID.</p>
<p>Switch M2 on and off. The evidence changes what a model can read. The model still writes one token at a time and may ignore part of an instruction.</p>`,
			notes: `<p>We used the original SmolLM2-135M-Instruct and Qwen2.5-0.5B-Instruct, with no adapters. We chose the most likely token each time, stopping at the end marker or 32 new tokens. Each coloured dash counts one token, including the end marker if chosen. Both rows play at a common pace. ↵ marks a line break. This one question cannot rank the models.</p>`,
			controls: [contextControl]
		},
		{
			id: 'evidence',
			chapter: 'verify',
			scene: 'evidence',
			title: 'Remove the answer, then change it',
			body: `<p>Start again with both passages. Remove M1. Qwen now says “Not given”. Put M1 back with a <strong>deliberately false number</strong>. The answer follows the edited copy. The <a href="../local-model-memory/#context">published lesson</a> still says 22.5 MiB.</p>
<p>A faithful copy can be wrong. Check that the source is trustworthy and up to date before relying on the answer.</p>`,
			notes: `<p>The edited copy changes only 22.5 MiB to 31.5 MiB in the prompt. M2 stays the same. We recorded each response with identical weights and decoding settings. No source lesson was changed.</p>`,
			controls: [evidenceControl]
		},
		{
			id: 'cite',
			chapter: 'verify',
			scene: 'evidence',
			title: 'Does the citation support the claim?',
			body: `<p>We tried a second instruction asking Qwen to put the citation first. It gave only an ID. Compare that separate reply with the earlier answer. With M1 removed it still cited M2. That passage gives a cost per token.</p>
<p>Open <a href="../local-model-memory/#context">M1</a> and <a href="../local-model-memory/#pair">M2</a>. Does the cited text contain the right units and conditions? Does it agree with the original? Even a real ID can point to the wrong evidence.</p>`,
			notes: `<p>The second instruction was “${cite.system}” The check here is specific to one fact. It looks for a supplied passage whose unaltered text supports the recorded amount for 1,024 slots at FP16. General claims need a more careful review.</p>`,
			controls: [evidenceControl]
		}
	]
};
