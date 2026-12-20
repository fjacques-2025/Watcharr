<script lang="ts">
	import { goto } from "$app/navigation";
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import tooltip from "../actions/tooltip";
	import dismissable from "../attachments/dismissable.svelte";
	import Icon from "../Icon.svelte";
	import TagMenu from "../tag/TagMenu.svelte";
	import DetailedMenu from "./DetailedMenu.svelte";
	import FaceMenu from "./FaceMenu.svelte";
	import FollowingMenu from "./FollowingMenu.svelte";
	import {
		modeOf,
		setWatchedListMode,
		store,
		type WatchedListMode,
	} from "@/store.svelte";
	import type { Icon as IconName } from "@/types";

	let faceMenuShown = $state(false);
	let faceMenuBtn: HTMLButtonElement | undefined = $state();
	let followingMenuShown = $state(false);
	let followingMenuBtn: HTMLButtonElement | undefined = $state();
	let detailedMenuShown = $state(false);
	let detailedMenuBtn: HTMLButtonElement | undefined = $state();
	let tagMenuShown = $state(false);
	let tagMenuBtn: HTMLButtonElement | undefined = $state();

	// Fork: moving between the nav bar's sections replaces the current page
	// instead of stacking them, so Back leaves the sections in one step.
	const sections = ["/discover", "/intheatres", "/live", "/tag"];
	function inSection(): boolean {
		const p = page.url.pathname;
		return sections.some((s) => p === s || p.startsWith(s + "/"));
	}
	function goSection(path: "/discover" | "/intheatres" | "/live") {
		goto(resolve(path), { replaceState: inSection() });
	}
	function isAt(s: string): boolean {
		const p = page.url.pathname;
		return p === s || p.startsWith(s + "/");
	}

	// The home list's types, now picked here rather than on the page.
	const listModes: {
		mode: WatchedListMode;
		label: string;
		icon: IconName;
		wh: number;
	}[] = [
		{ mode: "tv", label: "TV Shows", icon: "tv", wh: 24 },
		{ mode: "movie", label: "Movies", icon: "film", wh: 24 },
		{ mode: "book", label: "Books", icon: "book", wh: 24 },
	];
	let onHome = $derived(page.url.pathname === "/");
	let currentMode = $derived(modeOf(store.activeFilters?.type));
	function goListMode(m: WatchedListMode) {
		if (!onHome || currentMode !== m) setWatchedListMode(m);
		if (!onHome) {
			goto(resolve("/"), { replaceState: inSection() });
		}
		window.scrollTo({ top: 0 });
	}
</script>

<div class="ctr">
	<!-- Fork: two groups. Pages (left) take you somewhere — the list's
	     TV/Movies/Books, then the other sections; menus (right) open a popup.
	     They share a row when there's room and stack on narrow screens. -->
	<div class="group pages">
		{#each listModes as m (m.mode)}
			<div>
				<button
					class="plain other"
					data-active={onHome && currentMode === m.mode}
					onclick={() => goListMode(m.mode)}
					use:tooltip={{ text: m.label, pos: "bot" }}
				>
					<Icon i={m.icon} wh={m.wh} />
				</button>
			</div>
		{/each}
		<div>
			<button
				class="plain other discover"
				data-active={isAt("/discover")}
				onclick={() => goSection("/discover")}
				use:tooltip={{ text: "Discover", pos: "bot" }}
			>
				<Icon i="compass" wh={26} />
			</button>
		</div>
		<div>
			<button
				class="plain other"
				data-active={isAt("/intheatres")}
				onclick={() => goSection("/intheatres")}
				use:tooltip={{ text: "In Theatres", pos: "bot" }}
			>
				<Icon i="ticket" wh={24} />
			</button>
		</div>
		<div>
			<button
				class="plain other"
				data-active={isAt("/live")}
				onclick={() => goSection("/live")}
				use:tooltip={{ text: "Live shows", pos: "bot" }}
			>
				<Icon i="stage" wh={24} />
			</button>
		</div>
	</div>
	<div class="group menus">
		<div
			{@attach detailedMenuShown &&
				dismissable(() => (detailedMenuShown = false))}
		>
			<button
				class="plain other detailedView"
				onclick={() => {
					detailedMenuShown = !detailedMenuShown;
				}}
				use:tooltip={{
					text: "Detailed View",
					pos: "bot",
					condition: !detailedMenuShown,
				}}
				bind:this={detailedMenuBtn}
			>
				<Icon i="eye" />
			</button>
			{#if detailedMenuShown}
				<DetailedMenu trackEl={detailedMenuBtn} offsetPosForScroll={false} />
			{/if}
		</div>

		<!-- TAGS -->
		<div {@attach tagMenuShown && dismissable(() => (tagMenuShown = false))}>
			<button
				class="plain other tag"
				onclick={() => {
					tagMenuShown = !tagMenuShown;
				}}
				use:tooltip={{ text: "Tags", pos: "bot", condition: !tagMenuShown }}
				bind:this={tagMenuBtn}
			>
				<Icon i="tag" />
			</button>
			{#if tagMenuShown}
				<TagMenu
					onTagClick={(tag) => {
						goto(resolve(`/tag/${tag.id}`), { replaceState: inSection() });
						tagMenuShown = false;
					}}
					showManageBtn={true}
					trackEl={tagMenuBtn}
					offsetPosForScroll={false}
				/>
			{/if}
		</div>

		<!-- FOLLOWING -->
		<div
			{@attach followingMenuShown &&
				dismissable(() => (followingMenuShown = false))}
		>
			<button
				class="plain other following"
				onclick={() => {
					followingMenuShown = !followingMenuShown;
				}}
				use:tooltip={{
					text: "Following",
					pos: "bot",
					condition: !followingMenuShown,
				}}
				bind:this={followingMenuBtn}
			>
				<Icon i="people" wh={26} />
			</button>
			{#if followingMenuShown}
				<FollowingMenu
					close={() => (followingMenuShown = false)}
					trackEl={followingMenuBtn}
					offsetPosForScroll={false}
				/>
			{/if}
		</div>

		<!-- FACE -->
		<div {@attach faceMenuShown && dismissable(() => (faceMenuShown = false))}>
			<button
				class="plain face"
				onclick={() => {
					faceMenuShown = !faceMenuShown;
				}}
				bind:this={faceMenuBtn}>:)</button
			>
			{#if faceMenuShown}
				<FaceMenu trackEl={faceMenuBtn} offsetPosForScroll={false} />
			{/if}
		</div>
	</div>
</div>

<style lang="scss">
	.ctr {
		display: flex;
		// Fork: the groups share a row when they fit; otherwise the menus go
		// on top and the pages below (wrap-reverse), as on a phone.
		flex-flow: row wrap-reverse;
		justify-content: end;
		gap: 6px 24px;
		align-items: center;

		.group {
			display: flex;
			flex-flow: row nowrap;
			gap: 10px;
			align-items: center;
		}

		.group > div {
			width: 30px;
			height: 30px;
			display: flex;
			align-items: center;
			justify-content: center;

			button {
				display: flex;
				align-items: center;
				justify-content: center;
				width: 30px;
				height: 30px;
			}
		}

		button.other {
			padding-top: 2px;
			width: 28px;
			transition:
				fill 150ms ease,
				stroke 150ms ease,
				stroke-width 150ms ease;
			fill: $text-color;

			&:hover,
			&:focus-visible {
				:global(path) {
					fill: none;
					stroke: $text-color;
					stroke-width: 30px;
					stroke-linejoin: round;
				}
			}
		}

		// Where you are: a short bar under the page's icon.
		button[data-active="true"] {
			position: relative;

			&::after {
				content: "";
				position: absolute;
				left: 6px;
				right: 6px;
				bottom: -5px;
				height: 3px;
				border-radius: 2px;
				background-color: $text-color;
			}
		}

		button.discover {
			transition:
				fill 150ms ease,
				stroke 150ms ease,
				stroke-width 150ms ease,
				transform 150ms ease;

			&:hover,
			&:focus-visible {
				transform: rotate(60deg);
			}
		}

		button.face {
			padding-left: 4px;
			font-family:
				"Shrikhand",
				system-ui,
				-apple-system,
				BlinkMacSystemFont;
			font-size: 25px;
			transform: rotate(90deg);
			cursor: pointer;
			margin-left: 3px;
			transition:
				-webkit-text-stroke 150ms ease,
				color 150ms ease;

			&:hover,
			&:focus-visible {
				color: $bg-color;
				-webkit-text-stroke: 1.5px $text-color;
			}
		}
	}
</style>
