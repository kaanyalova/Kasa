<script lang="ts">
	import '../../../colors.css';
	import Checkbox from '../../Shared/Checkbox.svelte';
	import { InfiniteMediaStore } from '../../InfiniteMedia/InfiniteMediaStore.svelte';
	import { emit } from '@tauri-apps/api/event';
	import { commands } from '$lib/tauri_bindings';

	async function toggleShowFileNamesOption() {
		InfiniteMediaStore.setShowNames(!InfiniteMediaStore.getShowNames());
		await commands.setConfigValueBool(
			'Layout',
			'show_filenames',
			InfiniteMediaStore.getShowNames() ?? true
		);
	}

	let thumbnailScaleDisplay = $state(InfiniteMediaStore.getThumbnailScale());
	let thumbnailScaleTimer: number = 0;
	let ordering: string = $state('');

	function onChangeThumbnailScale(scale: number) {
		thumbnailScaleDisplay = scale;
		clearTimeout(thumbnailScaleTimer);
		thumbnailScaleTimer = setTimeout(async () => {
			InfiniteMediaStore.setThumbnailScale(scale);
			commands.setConfigValueF64('Layout', 'thumbnail_scale', scale);
		}, 200);
	}

	function onSelectOrdering() {}
</script>

<dialog class="layoutMenu" open>
	<ul>
		<li class="layoutMenuItem">
			<Checkbox
				onCheck={async () => await toggleShowFileNamesOption()}
				state={InfiniteMediaStore.getShowNames() ?? false}
			></Checkbox>
			<button
				class="layoutMenuItemDescription"
				onclick={async () => {
					await toggleShowFileNamesOption();
				}}>Show file names under media</button
			>
		</li>

		<li class="layoutMenuItem">
			<div class="scaleContainer">
				<label class="label" for="thumnailScaleSlider">Thumbnail Scale</label>

				<div class="scaleContent">
					<div class="scaleIcon" aria-hidden="true">
						<span class="icon-[material-symbols--photo-size-select-small] w-5 h-5"></span>
					</div>

					<div class="thumbnailScaleSliderContainer">
						<input
							id="thumnailScaleSlider"
							class="thumbnailScaleSlider"
							type="range"
							min="0.5"
							max="3"
							step="0.1"
							bind:value={() => thumbnailScaleDisplay, (v) => onChangeThumbnailScale(v ?? 1.0)}
						/>
					</div>

					<div class="thumbnailScaleSliderValue">
						<span class="thumbnailScaleText">
							{thumbnailScaleDisplay}
						</span>
					</div>
				</div>
			</div>
		</li>

		<li class="layoutMenuItem">
			<div class="selectOrdering">
				<label class="label" for="orderSelect"> Order items by </label>
				<span class="selectDownIcon" aria-hidden="true"> ▼ </span>
				<span class="selectIcon" aria-hidden="true">
					<span class="icon-[material-symbols--sort] innerSelectIcon"></span>
				</span>

				<select class="orderSelect" name="" id="orderSelect">
					<option value="resolution">Resolution</option>
					<option value="newest_first">Newest First</option>
					<option value="oldest_first">Oldest First</option>
				</select>
			</div>
		</li>
	</ul>
</dialog>

<style lang="scss">
	.selectOrdering {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		position: relative;
	}

	.selectDownIcon {
		width: 25px;
		height: 24px;
		background-color: var(--secondary-alt);
		position: absolute;
		font-size: 10px;
		top: 25px;
		right: 1px;
		align-self: flex-end;
		text-align: center;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.selectIcon {
		width: 26px;
		height: 26px;
		background-color: var(--accent);
		position: absolute;
		top: 24px;
		border: 1px solid var(--accent-border);
	}

	.innerSelectIcon {
		color: var(--text-opposite);
	}

	/*
	this only works on webkit and chrome, not firefox yet, doesn't matter as theres no firefox based webviews
	*/
	select,
	::picker(select) {
		appearance: base-select;
	}

	.orderSelect option {
		background-color: var(--background);
		border: 1px solid var(--secondary-alt);
		outline: none;
		color: var(--text);
		font-size: medium;
		padding-left: 4px;
	}

	.orderSelect option:hover {
		background-color: var(--secondary-alt);
		border: 1px solid var(--primary);
	}
	.orderSelect:hover {
		border: 1px solid var(--primary);
	}

	.orderSelect option::checkmark {
		content: 'X';
		padding-left: 4px;
	}

	.orderSelect {
		cursor: pointer;
		background-color: var(--background);
		border: 1px solid var(--secondary-alt);
		outline: none;
		flex-grow: 1;
		padding-left: calc(26px + 4px);
	}

	.layoutMenu {
		width: 300px;
		height: 200px;
		background-color: var(--background);
		color: var(--text);
		border: 1px solid var(--secondary-alt);
		position: fixed;
		left: calc(100vw - 350px);
		top: calc(32px + 8px);
		border-radius: 8px;
		padding: 8px;
	}

	.layoutMenuItem {
		display: flex;
		text-align: center;
		align-items: center;
		padding: 2px;
	}

	.layoutMenuItemDescription {
		margin: 4px;
		font-size: small;
	}

	.scaleIcon {
		background-color: var(--accent);
		color: var(--text-opposite);
		border: 1px solid var(--accent-border);
		width: 36px;
		height: 36px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.thumbnailScaleSliderValue {
		background-color: var(--secondary-alt);
		color: var(--text);
		padding: 2px;
		font-weight: bold;
		width: 36px;
		height: 36px;
		text-align: center;
		border-radius: 0px 4px 4px 0px;
	}

	.thumbnailScaleSlider {
		padding: 4px;
		position: relative;
		top: 2px;
		width: 100%;
	}

	.thumbnailScaleSliderContainer {
		border: 1px solid var(--secondary-alt);
		padding-left: 4px;
		padding-right: 4px;
		width: 100%;
	}

	.thumbnailScaleText {
		position: relative;
		top: 3px;
	}

	.scaleContent {
		display: flex;
		width: 100%;
	}

	.label {
		display: block;
		text-align: left;
		font-size: smaller;
		margin: 2px;
	}

	.scaleContainer {
		width: 100%;
	}
</style>
