import { conversion, ggufFile } from './smol.ts';

// POSIX examples. The subshell keeps the example cache separate from other projects.
const folder = `  export HF_HOME="$PWD/hf-cache"
  export HF_HUB_CACHE="$HF_HOME/hub"
  export HF_XET_CACHE="$HF_HOME/xet"`;
const get = `hf download \\
    ${conversion.repo} \\
    ${ggufFile} \\
    --revision ${conversion.revision}`;

export const preview = `(
${folder}
  ${get} --dry-run
)`;

export const download = `(
${folder}
  ${get} --quiet
)`;

export const question = 'What is the capital of France?';
/** Only the two recorded questions and integral output limits enter the shell example. */
export function runTurn(country: unknown, requested: number) {
	const limit = Number.isInteger(requested) && requested >= 1 && requested <= 16 ? requested : 16;
	const prompt = country === 'japan' ? 'What is the capital of Japan?' : question;
	return `(
${folder}
  export HF_HUB_OFFLINE=1
  model=$(${get} --quiet) &&
  llama-cli -m "$model" --offline \\
    --device none -ngl 0 -t 4 -c 1024 \\
    --single-turn --temp 0 -n ${limit} \\
    -p '${prompt}'
)`;
}
export const run = runTurn('france', 16);
