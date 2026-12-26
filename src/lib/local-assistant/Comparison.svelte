<script lang="ts">
	import Paper from './Paper.svelte';
	import ReplyPaper from './ReplyPaper.svelte';
	import { items, choice, type Reply } from './routing.ts';
	import { blue, violet, green, red } from '#lib/local-model/colors.ts';
	let {
		index,
		before,
		after,
		t,
		reduced,
		show = true,
		first = 'Before',
		second = 'After'
	}: {
		index: number;
		before: Reply;
		after: Reply;
		t: number;
		reduced: boolean;
		show?: boolean;
		first?: string;
		second?: string;
	} = $props();
	const item = $derived(items[index]);
	const inputs = $derived(
		before.input === after.input ? String(before.input) : before.input + ' vs ' + after.input
	);
	const verdict = (answer: Reply) => {
		const label = choice(answer);
		return !label ? 'No label' : label === item.label ? 'Right lesson' : 'Wrong lesson';
	};
</script>

<g>
	<Paper
		y={14}
		height={144}
		title={index ? 'Test ' + index : 'Demo'}
		note={inputs + ' input tokens' + (show ? ' · Want ' + item.label : '')}
		text={item.question}
		color={blue}
	/>
	<ReplyPaper
		{t}
		{reduced}
		y={174}
		height={221}
		title={first}
		verdict={verdict(before)}
		reply={before}
		compact={before.text.length > 75 ? before.text.slice(0, 61) + '…' : ''}
		color={violet}
	/>
	{#if show}
		<ReplyPaper
			{t}
			{reduced}
			y={411}
			height={170}
			title={second}
			verdict={verdict(after)}
			reply={after}
			color={choice(after) === item.label ? green : red}
		/>
	{:else}
		<Paper
			y={411}
			height={170}
			title={second}
			note="Hidden"
			text="Which label do you expect?"
			color={blue}
		/>
	{/if}
</g>
