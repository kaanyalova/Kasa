<script lang="ts">
	import { tick } from 'svelte';
	import type { MouseEventHandler } from 'svelte/elements';
	import { stat } from '@tauri-apps/plugin-fs';
	import { trace } from '@tauri-apps/plugin-log';

	let { tagName, onCheck, checkboxState }: TagPickerCheckBoxProps = $props();

	function onClick() {
		if (checkboxState === 'selected') {
			checkboxState = 'unselected';
			onCheck(checkboxState, tagName);
		} else {
			checkboxState = 'selected';
			onCheck(checkboxState, tagName);
		}
	}
	function onContextMenu(e: Event) {
		e.preventDefault();
		if (checkboxState === 'exclude') {
			checkboxState = 'unselected';
			onCheck(checkboxState, tagName);
		} else {
			checkboxState = 'exclude';
			onCheck(checkboxState, tagName);
		}
	}
</script>

<div class="tagPickerCheckBox">
	<button
		class="checkBox"
		onclick={() => onClick()}
		oncontextmenu={(e) => onContextMenu(e)}
		class:active={checkboxState === 'selected' || checkboxState === 'exclude'}
	>
		{#if checkboxState === 'selected'}
			<span class="icon-[material-symbols--check] w-4 h-4"></span>
		{:else if checkboxState === 'exclude'}
			<span class="icon-[material-symbols--close] w-5 h-5"></span>
		{:else}{/if}
	</button>
</div>

<style>
	.tagPickerCheckBox {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: 8px;
	}

	.active {
		border: 1px solid var(--accent) !important;
		/*background-color: color-mix(in srgb, var(--secondary-alt) 80%, var(--text) 20%) !important; */
	}

	.checkBox {
		height: 20px;
		width: 20px;
		display: flex;
		align-items: center;
		justify-content: center;
		fill: var(--text);
		border: 1px solid var(--border-on-secondary-alt);
		background-color: var(--secondary-alt);
	}

	.checkBox:hover {
		background-color: color-mix(in srgb, var(--secondary-alt) 80%, var(--text) 20%) !important;
	}
</style>
