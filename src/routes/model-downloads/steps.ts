import type { ExplainerSpec } from '#lib/explainer/index.ts';
import { conversion, original } from '#lib/local-model/smol.ts';
import { preview, download, run } from '#lib/local-model/commands.ts';
import { match } from './hub';

export const spec: ExplainerSpec = {
	slug: 'model-downloads',
	title: 'Downloading a model from Hugging Face',
	summary:
		'Choose one file from a real Hugging Face repository, see how much it transfers and follow a second request into the local cache.',
	chapters: [
		{ id: 'choose', title: 'Choose a file' },
		{ id: 'save', title: 'Keep a local copy' },
		{ id: 'use', title: 'Use it again' }
	],
	steps: [
		{
			id: 'repo',
			chapter: 'choose',
			title: 'Which download button?',
			scene: 'hub',
			essential: `<p>Meet SmolLM2, the model that answered the opening chat. <strong>135M</strong> means roughly 135 million learned numbers. <strong>Instruct</strong> means it had extra practice following instructions.</p>
<p>Hugging Face hosts collections of files called repositories. Switch publishers. One shares the original model and the other packages it for a different program.</p>`,
			body: `<p>You want a small model that can answer a question on your laptop. On Hugging Face, search for <strong>SmolLM2-135M-Instruct</strong>. Here “135M” means about 135 million learned numbers. “Instruct” means extra training to respond to instructions. You can try every screen without installing anything.</p>
<p>The name before the slash tells you who published the files. Switch from <a href="https://huggingface.co/${original.repo}/tree/${original.revision}">the original team</a> to <a href="https://huggingface.co/${conversion.repo}/tree/${conversion.revision}">a community conversion</a>. Each <dfn data-def="A versioned collection of files under one owner and name on the Hub.">repository</dfn> offers choices. You usually need only a few of its files.</p>`,
			notes: `<p>135M rounds the count of learned numbers to millions. A base model learns to continue text. An Instruct model gets extra training to respond to instructions. A conversion repackages the trained model and may round its numbers.</p><p>Read the model card for the intended use, licence and limitations. Check who made the conversion and which original it names. Both examples are public and list Apache 2.0. Other models can require access approval. File counts here include supporting files at the linked revisions.</p>`,
			controls: [
				{
					type: 'select',
					id: 'repo',
					label: 'Publisher',
					default: 'conversion',
					options: [
						{ label: 'HuggingFaceTB', value: 'original' },
						{ label: 'bartowski', value: 'conversion' }
					]
				}
			]
		},
		{
			id: 'match',
			chapter: 'choose',
			title: 'Match the files to the program',
			exercise: {
				goal: 'Get Transformers to show Ready with the publisher’s files, without importing a GGUF.',
				hint: 'The weights need a description of the model and a way to turn your text into tokens.',
				check: ({ runtime, pack }) => {
					const saved = match(String(runtime), String(pack));
					if (runtime !== 'hf')
						return {
							ok: false,
							message:
								'First choose Transformers as the program. Each program expects its own set of files.'
						};
					if (saved.result === 'Ready')
						return {
							ok: true,
							message: `These ${saved.files} files include the weights, settings and tokenizer. For the next step we’ll switch back to the single GGUF for llama.cpp.`
						};
					return {
						ok: false,
						message: saved.gguf
							? 'That file needs a separate import. Find the original set.'
							: 'The weights are here, but the settings and tokenizer are missing.'
					};
				}
			},
			scene: 'hub',
			essential: `<p>The program that runs a model is its <strong>runtime</strong>. It needs the learned numbers (weights), instructions for connecting them and a tokenizer to turn text into IDs.</p>
<p>Try both programs. Transformers, a software library, usually reads several files. For llama.cpp one <strong>GGUF</strong> file can hold all three parts. We’ll follow the smaller version marked <strong>Q4_0</strong>.</p>`,
			body: `<p>A <dfn data-def="The program that reads the model and performs its calculations.">runtime</dfn> turns the downloaded numbers into a working model. Try both programs with just the weights. What else do they need?</p>
<p>For the usual Transformers folder, take the weights, settings and tokenizer files together. For llama.cpp, one compatible <strong>GGUF</strong> here already contains all three. Pick <strong>Q4_0</strong>, a compact version. The other GGUF sizes are alternatives.</p>`,
			notes: `<p>The six-file example includes model.safetensors, config.json, generation_config.json, tokenizer.json, tokenizer_config.json and special_tokens_map.json. Other models can split weights into numbered shards. Use the index and all required shards together.</p><p>These are the standard loading routes for this example. <a href="https://huggingface.co/docs/transformers/gguf">Transformers can also import some GGUFs</a> through a separate conversion path. An adapter labelled LoRA generally needs its matching base model too.</p>`,
			controls: [
				{
					type: 'select',
					id: 'runtime',
					label: 'Program',
					default: 'llama',
					options: [
						{ label: 'llama.cpp', value: 'llama' },
						{ label: 'Transformers', value: 'hf' }
					]
				},
				{
					type: 'select',
					id: 'pack',
					label: 'What you saved',
					default: 'gguf',
					options: [
						{ label: 'Weights only', value: 'weights' },
						{ label: 'Six files', value: 'bundle' },
						{ label: 'GGUF · Q4_0', value: 'gguf' }
					]
				}
			]
		},
		{
			id: 'preview',
			chapter: 'save',
			title: 'Check before you download',
			scene: 'transfer',
			essential: `<p>Compare the <strong>91.9 MB Q4_0 file</strong> with the whole collection. A preview checks how much is missing without saving the weights. You can finish every exercise here in your browser.</p>
<p><strong>Optional terminal setup.</strong> In a Mac or Linux terminal (or WSL on Windows), open a writable folder on your chosen drive. Use that same folder through the last command.</p>
<p>Check <code>hf version</code> for the downloader and <code>llama-cli --help</code> for the program that will run the model. Expect a version and a help page. If a command is missing, see the installation instructions for <a href="https://huggingface.co/docs/huggingface_hub/guides/cli">hf</a> or <a href="https://github.com/ggml-org/llama.cpp">llama.cpp</a> first.</p>
<p>The preview below contacts Hugging Face. The long number after <code>--revision</code> asks for this exact version, even if the publisher releases a newer one. The commands keep their download cache under <code>hf-cache</code> in this folder.</p>`,
			body: `<p>Our target is <strong>one Q4_0 file</strong>. Compare it with the whole conversion repository. The long revision ID pins a particular snapshot, even if the publisher changes the default branch.</p>
<p>Trying it yourself is optional. In a Mac or Linux terminal with the <a href="https://huggingface.co/docs/huggingface_hub/guides/cli">hf tool</a> installed, start in a writable folder on your chosen drive. Stay there for the next commands. This preview contacts the Hub and reports how much is missing. It leaves the weights on the Hub.</p>`,
			command: { label: 'Preview · POSIX shell', text: preview },
			notes: `<p>The example puts the Hub and transfer caches under <code>hf-cache</code> in the current folder. The parentheses keep these settings local to this command. A public file needs no login here. Run commands only after checking their source and destination.</p><p>The repository has 23 GGUF variants plus supporting files. The totals use the listed file sizes at this revision. A different tool can store its own copy.</p>`,
			controls: [{ type: 'toggle', id: 'cached', label: 'Already cached', default: false }]
		},
		{
			id: 'transfer',
			chapter: 'save',
			title: 'How long will it take?',
			scene: 'transfer',
			prediction: {
				question:
					'You saved only Q4_0. You go offline and request Q8_0 from the same repository. What will the download cache do?',
				choices: ['Report the file missing', 'Use Q4_0 in its place', 'Convert it to Q8_0'],
				answer: 0,
				why: 'These are two different files. The cache can reuse the saved Q4_0 file offline. Try both requests on the next screen.'
			},
			essential: `<p>Slide the link speed. A <strong>bit</strong> is a 0 or a 1. Eight bits make a <strong>byte</strong>. At 100 million bits per second, the 91.9 million bytes in Q4_0 take about 7.4 seconds to transfer.</p>
<p>The animation speeds this up. Only run the command below if you want to <strong>save the file</strong>. Run it online in the folder you used for the preview. It prints a path ending in <code>Q4_0.gguf</code>.</p>`,
			body: `<p>Slide the link speed. An internet plan quotes <strong>bits</strong> per second, but the file is measured in <strong>bytes</strong>. Each byte takes eight bits. At 100 megabits per second the file alone takes about 7.4 seconds.</p>
<p>The animation compresses time. The command below really downloads about <strong>92 MB</strong> if missing and prints the file’s path. The page itself downloads no model.</p>`,
			command: { label: 'Save Q4_0 · same folder', text: download },
			notes: `<p>The calculation assumes a steady transfer from an empty cache. It leaves out connection setup, competing traffic and disk writes. This file is 91,893,088 bytes. That is 91.9 decimal MB or 87.6 MiB, where one MiB is 1,048,576 bytes.</p>`,
			controls: [
				{
					type: 'range',
					id: 'rate',
					label: 'Link speed',
					min: 10,
					max: 500,
					step: 10,
					default: 100,
					unit: ' Mb/s'
				}
			]
		},
		{
			id: 'cache',
			chapter: 'use',
			title: 'Where did the file go?',
			comparison: {
				changed: 'You requested Q8_0 instead of Q4_0. The offline lookup failed.',
				fixed:
					'The disk still holds the same Q4_0 file. Switch back to it without downloading a second copy.'
			},
			scene: 'cache',
			essential: `<p>The <strong>download cache</strong> keeps a file on disk. Try opening the saved Q4_0 file with the network off. Now ask for Q8_0. A link can point to an existing copy but cannot supply a missing file.</p>
<p>The KV cache has a different job. It saves calculation results while a conversation runs. Opening a downloaded file does not restore an old conversation.</p>`,
			body: `<p>Start each trial with Q4_0 saved. On a system with file links, the <dfn data-def="A local store of downloads that later requests can reuse.">cache</dfn> stores the bytes in a blob. The filename under <code>snapshots</code> points to it. Following that link uses one copy of the contents.</p><p>Request Q8_0 instead. With the network off, the new file is missing. Switch back to Q4_0. It still works.</p>`,
			notes: `<p>A request online can check metadata even if the weights are already there. A second revision pointing to identical content can reuse the same blob. On systems without link support the <a href="https://huggingface.co/docs/huggingface_hub/guides/manage-cache">cache layout</a> can differ. The counter tracks model payloads only. Different caches, partial downloads and transfer chunks can use extra space.</p>`,
			controls: [
				{
					type: 'select',
					id: 'wanted',
					label: 'Requested file',
					default: 'Q4_0',
					options: [
						{ label: 'Q4_0', value: 'Q4_0' },
						{ label: 'Q8_0', value: 'Q8_0' }
					]
				},
				{ type: 'toggle', id: 'offline', label: 'Offline', default: true }
			]
		},
		{
			id: 'offline',
			chapter: 'use',
			title: 'Ask it a question offline',
			scene: 'cache',
			body: `<p>With the Q4_0 file saved and <a href="https://github.com/ggml-org/llama.cpp">llama.cpp</a> installed, try this in the same folder. The first command looks up the cached path offline. If it succeeds, <code>llama-cli</code> runs one turn on your CPU.</p>
<p>The question goes to the local program. Our run started with “The capital of France is Paris.” Change the question in your terminal and see what you get.</p>`,
			command: { label: 'Run offline · same folder', text: run },
			notes: `<p>We tested <code>hf</code> 2.8.0 and llama.cpp build 13368. Use <code>hf version</code> and <code>llama-cli --help</code> to check your tools. On Windows, use a compatible shell such as WSL with the tools installed there.</p><p>“Command not found” points to a missing executable or PATH setting. If the file lookup fails offline, check the folder, filename and revision and repeat the download online. The generated words can differ across builds. The rest of the path opens this file and traces the reply.</p>`
		}
	]
};
