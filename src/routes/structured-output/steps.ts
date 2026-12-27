import type { ExplainerSpec } from '#lib/explainer/index.ts';
import { passage, sourceLink } from '#lib/local-assistant/library.ts';
import { completion, lessons, quotes, system, trace, names } from './model.ts';
export const spec: ExplainerSpec = {
	slug: 'structured-output',
	title: 'Structured output and JSON',
	summary:
		'Ask a model for a lesson ID and a quote. Watch a real token constraint at work and catch a reply that passes the format check but cites the wrong lesson.',
	chapters: [
		{ id: 'expect', title: 'Ask for fields' },
		{ id: 'limit', title: 'Limit the choices' },
		{ id: 'verify', title: 'Check the meaning' }
	],
	steps: [
		{
			id: 'reply',
			chapter: 'expect',
			scene: 'reply',
			title: 'What can the app read?',
			exercise: {
				goal: 'Find a reply that quotes its lesson accurately but has nothing to do with the reader’s question.',
				hint: 'Try a question outside this library of AI lessons. Can the constraint force the model to pick a quotation anyway?',
				check: (params) => {
					const { passes } = completion(Number(params.case) - 1, Boolean(params.constrain));
					if (!passes[0])
						return {
							ok: false,
							message: 'The app can’t read these fields yet. Try constraining the reply.'
						};
					if (!passes[3])
						return {
							ok: false,
							message:
								'The quote and its source don’t match. Look for an accurate quotation on the wrong subject.'
						};
					if (passes[4])
						return {
							ok: false,
							message:
								'This reply answers the question. Try a reader who needs help outside these lessons.'
						};
					return {
						ok: true,
						message:
							'Memory really does give that cache size. It can’t tell anyone which train to take. The app needs a way to say that no lesson fits.'
					};
				}
			},
			comparison: {
				changed:
					'Constraining the reply made question 5 readable as JSON. It also let Qwen choose an unrelated quote.',
				fixed:
					'The question, the available sentences and the model weights stayed fixed. The app still has to check the evidence.'
			},
			essential: `<p>The app needs a lesson name and a quotation to build a link. We asked Qwen for <strong>JSON</strong>, a text format that labels each value. Try question 5. Can a person read the free reply? Can the app find the two fields?</p>
<p>Turn on <strong>Constrain the reply</strong>. The app only allows next tokens that can still fit its rules. Check the lesson and the quotation. Do they tell you what pins a model version?</p>`,
			body: `<p>You want a button that opens the right lesson and shows a quotation. A person might understand “Files” followed by a sentence. An app needs to know where each field begins and ends. Ask for <strong>JSON</strong>, a text format for labelled values.</p>
<p>Inspect Qwen’s reply to question 5. Turn on the <strong>constraint</strong>. At each step the app now allows only tokens that can still lead to an approved layout with a known ID and a quotation from our list. Can the app read it? Would it open the right page?</p>`,
			notes: `<p>We sent Qwen2.5-0.5B-Instruct five real sentences labelled by lesson, then one question. Our instruction was “${system}” We chose the most likely token each time, with a limit of 96. Each coloured dash counts one generated token, including the end marker. These are curated examples of behaviour, separate from the routing test.</p>`,
			controls: [
				{
					type: 'range',
					id: 'case',
					label: 'Question',
					min: 1,
					max: 6,
					default: 5,
					format: (n) => n + ' · ' + names[n - 1]
				},
				{ type: 'toggle', id: 'constrain', label: 'Constrain the reply', default: false }
			]
		},
		{
			id: 'fields',
			chapter: 'expect',
			scene: 'fields',
			title: 'Three different ways to fail',
			prediction: {
				question:
					'The app can read both fields and recognises the lesson ID. What should it do next?',
				choices: ['Check the quote against the lesson', 'Show the citation as verified'],
				answer: 0,
				why: 'One reply quoted a correct sentence but pointed to the wrong lesson. The app must check where the sentence came from and whether it answers this question.'
			},
			essential: `<p>We’ve switched to the <strong>cache question</strong>. Start with <strong>Intact</strong>. Both recordings here answer this question.</p>
<p>The braces group two named fields. Each value should be a <strong>string</strong>, which means text in quotes. These rules are the <strong>schema</strong>. Remove a brace, then replace the quote with a number. Where does each check stop?</p>
<p>Try Free reply. This time the app can read the fields, but Qwen put a whole sentence where the lesson ID belongs.</p>`,
			body: `<p>The braces enclose an object. Each field has a name and a value. Both values should be strings, pieces of text between quotation marks. That requirement is part of the <strong>schema</strong>, the rules for the data we expect.</p>
<p>Try removing the closing brace. Then try putting a number in the quote field. Now look at the unmodified free reply. The value in its lesson field includes a whole sentence. Would that ID work?</p>`,
			notes: `<p>The intact and free replies come from the same cache question. The missing brace and numeric quote are deliberate test edits. A parser checks the syntax. Our next check calls for exactly two string fields named lesson and quote. We also check the ID against the four lessons.</p>`,
			controls: [
				{
					type: 'select',
					id: 'fault',
					label: 'Inspect',
					default: 'clean',
					options: [
						{ label: 'Intact', value: 'clean' },
						{ label: 'No brace', value: 'cut' },
						{ label: 'Number', value: 'wrongType' },
						{ label: 'Free reply', value: 'free' }
					]
				}
			]
		},
		{
			id: 'mask',
			chapter: 'limit',
			scene: 'mask',
			title: 'Stop a bad token before it lands',
			body: `<p>For a small experiment we allowed four lesson IDs and five quotations in a fixed layout. That makes 20 possible strings. After each piece we ruled out any next token that could no longer lead to one of them. This is <strong>constrained decoding</strong>.</p>
<p>At token 3 the model prefers a different way to start the value. Only one token fits our layout. At token 4 all four IDs remain possible. Step through the first quote and see when the choice narrows to one sentence.</p>`,
			notes: `<p>The runner encoded every complete allowed string with the model’s own tokenizer and added an end marker. It kept the highest-scoring allowed token at each prefix. Our compact spelling excludes other valid JSON layouts, including one with a space after the colon. ␣ stands for a space. The preferred token is measured at this prefix. An unconstrained run can follow a different prefix.</p>`,
			controls: [
				{ type: 'range', id: 'token', label: 'Next token', min: 1, max: trace.length, default: 3 }
			]
		},
		{
			id: 'scores',
			chapter: 'limit',
			scene: 'scores',
			title: 'A valid object can still be wrong',
			body: `<p>Toggle the constraint and follow each row from left to right. We parse the JSON, check the two fields, look up the ID and search that lesson for the quoted text. Finally, does that quotation answer this question?</p>
<p>All six constrained replies had known IDs. Only two passed every check. Look at the block-size question. The model gave the correct sentence but pointed to the wrong lesson.</p>`,
			notes: `<p>Each check requires the earlier checks to pass. We wrote an answer key for these six questions. The last column checks the exact sentence we selected. In an open-ended task, other wording could be valid and someone may need to judge it.</p>`,
			controls: [
				{ type: 'toggle', id: 'scoreStrict', label: 'Use constrained replies', default: true }
			]
		},
		{
			id: 'repair',
			chapter: 'verify',
			scene: 'repair',
			title: 'Repair the block-size answer',
			body: `<p>Start with Qwen’s actual constrained reply to question 3. It says Memory. Read <a href="../weight-quantization/#cost">the source of the quotation</a>. Change the ID to match. Which checks turn green?</p>
<p>Now choose a different quote. Even a matching ID and quotation can fail to answer a question about Q4_0. Your edits here change the candidate reply, leaving the model alone.</p>`,
			notes: `<p>The five choices come from ${quotes.map((q) => sourceLink(passage(q.id))).join(' · ')}. The selector displays the exact sentence that the app will check.</p>`,
			controls: [
				{
					type: 'select',
					id: 'id',
					label: 'Lesson ID',
					default: 'Memory',
					options: lessons.map((name) => ({ label: name, value: name }))
				},
				{
					type: 'range',
					id: 'quote',
					label: 'Quotation',
					min: 1,
					max: quotes.length,
					default: 3,
					format: (n) => quotes[n - 1].id
				}
			]
		},
		{
			id: 'other',
			chapter: 'verify',
			scene: 'decline',
			title: 'Leave room for “none of these”',
			body: `<p>Which train goes to the coast? None of our four lessons can help. The original constraint forces a choice. Add a way out, an <strong>Other</strong> label with an empty quote. The model could now decline. Did it?</p>
<p>Choose the manual correction. A real app could withhold the link and ask the reader to clarify. Good rules give the system a way to say it has no evidence. You still need to test whether it uses that option.</p>`,
			notes: `<p>The unrestricted reply was simply “Other”, which our parser could not use. We repeated generation with 20 allowed objects and again with 21. Both runs chose the same irrelevant memory quote. The final option is a human correction. It is not a third model run.</p>`,
			controls: [
				{
					type: 'select',
					id: 'escape',
					label: 'Allowed replies',
					default: 'forced',
					options: [
						{ value: 'forced', label: 'Four lessons' },
						{ value: 'allowed', label: 'Allow Other' },
						{ value: 'human', label: 'Manual fix' }
					]
				}
			]
		}
	]
};
