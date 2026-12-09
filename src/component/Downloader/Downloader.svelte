<script lang="ts">
	import BorderedBox from '../Shared/BorderedBox.svelte';
	import '../../fonts.css';
	import HorizontalDivider from '../Shared/Dividers/HorizontalDivider.svelte';
	import { DividerSizes } from '../Shared/Dividers/DividerSizes';
	import { commands, events, type GalleryDlStatus } from '$lib/tauri_bindings';
	import { onDestroy, onMount } from 'svelte';
	import { stat } from '@tauri-apps/plugin-fs';
	import { listen, type UnlistenFn } from '@tauri-apps/api/event';
	import DownloaderRow from './DownloaderRow.svelte';
	import { configDir } from '@tauri-apps/api/path';
	import {
		openFilePickerWithSelectDialog,
		openFilePickerWithSingleFolderSelection
	} from '$lib/openFilePicker';

	let downloadStatuses: Record<string, GalleryDlStatus> = $state({});
	let downloadBox = $state('');
	let unlistenFn: UnlistenFn | undefined;
	let outputPath = $state('');

	async function onDownload() {
		await commands.queueDownloadJob(downloadBox);
		downloadBox = '';
	}

	onMount(async () => {
		events.downloaderProgressUpdatedEvent.listen(async () => {
			downloadStatuses = await commands.getDownloaderStatuses();
		});

		await getGalleryDlOutputFolder();
	});

	async function onOpenGalleryDlConfigFile() {
		const config = await commands.getConfig();
		const path = config.Downloader.gdl_config_path;

		if (path) {
			await commands.openWithSystemDefaultApp(path);
		}
	}

	async function getGalleryDlOutputFolder() {
		const config = await commands.getConfig();
		outputPath = config.Downloader.output_path;
	}

	async function setGalleryDlOutputPath() {
		const selection = await openFilePickerWithSingleFolderSelection();
		console.log(`selected the ${selection} folder as the gallery-dl output dir`);

		if (selection) {
			await commands.setConfigValueStr('Downloader', 'output_path', selection);
			await getGalleryDlOutputFolder();
		}
	}

	document.addEventListener('keypress', async (ev) => {
		if (ev.key === 'Enter') {
			ev.preventDefault();
			await onDownload();
		}
	});
</script>

<div class="downloader">
	<div class="sections">
		<div class="leftSide">
			<div class="downloadBar">
				<div class="downloadIcon">
					<span class="icon-[material-symbols--download] w-5 h-5"></span>
				</div>
				<!---
				is this an accessibility problem? i wish these had better explanations.
				https://github.com/sveltejs/svelte/issues/6629
				-->
				<!-- svelte-ignore a11y_autofocus -->
				<input
					type="text"
					class="urlInput"
					placeholder="URL to download"
					autofocus
					bind:value={downloadBox}
				/>
			</div>
			<div class="galleryDlDownloadOutputBox">
				<span class="outputPathLabel">Files will be downloaded to</span>
				<!--Do i want something else then the title popup?-->
				<span class="code outputPath" title={outputPath}>{outputPath}</span>
			</div>

			<div class="downloadStatusesTitle">Downloads</div>
			<div class="downloadStatuses">
				<ul class="multicolorRows downloaderRow">
					{#each Object.entries(downloadStatuses) as [_, status]}
						<DownloaderRow
							downloadSpeed={status.bytes_per_second}
							downloadedSize={status.bytes_downloaded}
							fileSize={status.bytes_total}
							extractorName={status.extractor}
							url={status.url}
							didFail={false}
							failureReason=""
						></DownloaderRow>
					{/each}
				</ul>
			</div>
		</div>

		<div class="rightSide">
			<button class="downloadButton" onclick={onDownload}> Download </button>
			<button class="galleryDlConfigButton" onclick={onOpenGalleryDlConfigFile}>
				Open gallery_dl config
			</button>
			<button class="galleryDlConfigButton" onclick={setGalleryDlOutputPath}
				>Set download directory</button
			>

			<div class="versions">
				<span class="code">gallery_dl</span> version <span class="code"> 1.32.9</span>
				<span class="code">rustpython</span> version <span class="code"> 65bf2f3 </span>
			</div>
		</div>
	</div>

	<!--
	<div class="status">
		<button
			onclick={async () => {
				updateStatus();
			}}
		>
			UpdateStatus</button
		>
		{status}
	</div>
	-->
</div>

<style>
	.galleryDlDownloadOutputBox {
		color: var(--text);
		display: flex;
		align-items: center;
		gap: 4px;
		min-width: 0;
		font-size: 11pt;
	}

	.outputPathLabel {
		flex: none;
		white-space: nowrap;
	}

	.outputPath {
		flex: 0 1 auto;
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	/*
	.galleryDlDownloadOutputBox:hover {
		overflow: auto !important;
		white-space: normal;
		word-break: break-all;
	}*/

	.downloadButton {
		padding: 4px;
		background-color: var(--accent);
		width: 100%;
		color: var(--text-opposite);
		border-radius: 6px;
		border: 1px solid color-mix(in srgb, var(--accent) 50%, black 50%);
		font-weight: bold;
		margin-top: 2px;
		margin-bottom: 2px;
	}

	.downloadButton:hover {
		background-color: color-mix(in srgb, var(--accent) 80%, black 20%);
	}

	.galleryDlConfigButton {
		padding: 4px;
		color: var(--text);
		border: 1px solid var(--secondary-alt);
		width: 100%;
		margin-top: 2px;
		margin-bottom: 2px;
		border-radius: 6px;
	}

	.galleryDlConfigButton:hover {
		background-color: var(--secondary-alt);
	}

	.downloader {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		overflow: hidden;
	}

	.sections {
		display: flex;
		flex-grow: 1;
		min-height: 0;
		overflow: hidden;
	}

	.rightSide {
		display: flex;
		flex-direction: column;
		flex: 0 0 30vw;
		color: var(--text);
		padding: 4px;
		word-wrap: break-word;
		font-size: small;
		border-left: 1px solid var(--secondary-alt);
	}

	.leftSide {
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		margin: 4px;
		min-width: 0;
		min-height: 0;
	}

	.downloadInputBox {
		flex-grow: 1;
		color: var(--text);
		resize: none;
		background-color: var(--background);
		font-family: 'UbuntuMono';
		font-size: small;
		outline: none;
	}

	.borderedBox {
		border: 1px solid var(--secondary-alt);
		/*padding: 4px;*/
		width: 100%;
	}
	.status {
		color: var(--text);
	}

	.urlInput {
		background-color: var(--background);
		outline: none;
		border: 1px solid var(--secondary-alt);
		color: var(--text);
		padding-left: 4px;
		padding-right: 4px;
		flex-grow: 1;
		min-width: 0;
		box-sizing: border-box;
	}

	.urlInput:focus {
		border: 1px solid var(--accent);
	}

	.code {
		font-family: 'UbuntuMono';
		border: 1px solid var(--secondary-alt);
		padding: 2px;
	}

	.versions {
		font-size: 14px;
		line-height: 24px;
		padding: 4px;
		border: 1px solid var(--secondary-alt);
		margin-top: 2px;
		margin-bottom: 2px;
	}

	.downloadBar {
		display: flex;
		width: 100%;
		margin-top: 4px;
		margin-bottom: 4px;
	}

	.downloadIcon {
		background-color: var(--accent);
		width: 32px;
		height: 32px;
		display: flex;
		border: 1px solid color-mix(in srgb, var(--accent) 50%, black 50%);
		align-items: center;
		justify-content: center;
	}

	.downloadStatuses {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		border: 1px solid var(--secondary-alt);
		color: var(--text);
		overflow-y: auto;
		overflow-x: hidden;
		min-width: 0;
		min-height: 0;
	}

	.downloadStatusesTitle {
		color: var(--text);
		font-weight: bold;
	}

	.multicolorRows :global(li:nth-child(2n)) {
		background-color: var(--secondary-alt);
	}
</style>
