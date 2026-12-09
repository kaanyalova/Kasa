<script lang="ts">
	import { formatCount, getCountColor } from '$lib/colorUtils';
	import { onLeftClickState, onRightClickState } from './CheckBoxUtils';
	import TagPickerCheckBox from './TagPickerCheckBox.svelte';

	let { checkboxState, onCheck, tagName, count, style }: TagPickerEntryProps = $props();
</script>

<button
	class="tagPickerEntry"
	{style}
	onclick={(e) => {
		e.preventDefault();
		checkboxState = onLeftClickState(checkboxState);
		onCheck(checkboxState, tagName);
	}}
	oncontextmenu={(e) => {
		e.preventDefault();
		checkboxState = onRightClickState(checkboxState);
		onCheck(checkboxState, tagName);
	}}
>
	<div class="tag">
		<div class="leftSide">
			<TagPickerCheckBox
				{tagName}
				checkboxState={checkboxState ?? 'unselected'}
				onCheck={/*handled by the whole button not here*/ () => {}}
			></TagPickerCheckBox>
			<label for="tag-{tagName}">
				<div class="tagName" id="tag-{tagName}">
					{tagName}
				</div>
			</label>

			<div class="count">
				{formatCount(count)}
			</div>
		</div>

		<div
			class="coloredPart fancyTagEndShape"
			style="background-color: {getCountColor(count)};"
		></div>
	</div>
</button>

<style>
	.tagPickerEntry {
		text-align: start;
	}

	.leftSide {
		padding-left: 4px;
		display: flex;
		flex-grow: 1;
		border: 1px solid var(--secondary-alt);
		border-right: none;
	}
	.tag {
		display: flex;
		border-left: none;
		position: relative;
	}

	.tagName {
		overflow-wrap: break-word;
		word-break: break-all;
		margin-right: 8px;
		width: 150px;
		cursor: pointer;
	}

	.count {
		margin-left: auto;
		min-width: 42px;
		color: var(--text);
		text-align: right;
		display: flex;
		align-items: center;
		flex-direction: row-reverse;
		border-radius: 0px 2px 2px 0px;
		padding-right: 4px;
	}

	.coloredPart {
		min-width: 12px;
		position: relative;
		min-height: 26px;
		aspect-ratio: auto;
	}

	.tagPickerEntry:hover :global(.checkBox) {
		background-color: color-mix(in srgb, var(--secondary-alt) 80%, var(--text) 20%) !important;
	}
</style>
