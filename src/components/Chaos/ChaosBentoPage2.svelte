<script lang="ts">
  import ChaosIcon from './ChaosIcon.svelte';
  import ChaosMusicCard from './ChaosMusicCard.svelte';
  import { magneticTilt } from '@/scripts/magneticTilt.ts';
  import type { Blog } from '@/types/blog.ts';
  import { sideBQuote, sideBToolsGroups } from '@data/bento.ts';

  export interface SideBGame {
    id: string;
    title: string;
    subtitle: string;
    status: string;
    rating: string;
    cover: string;
  }

  export interface SideBAnime {
    id: number;
    title: string;
    subtitle: string;
    status: string;
    rating: string;
    cover: string;
  }

  let {
    games,
    totalGames,
    anime,
    totalAnime,
    blogs,
    fxEnabled = true,
  }: {
    games: SideBGame[];
    totalGames: number;
    anime: SideBAnime[];
    totalAnime: number;
    blogs: Blog[];
    fxEnabled?: boolean;
  } = $props();

  let featuredBlogs = $derived(blogs.slice(0, 4));

  function formatBlogDate(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
  }
</script>

<div class="bento-page-grid grid grid-cols-1 lg:grid-cols-[minmax(310px,0.92fr)_minmax(0,1fr)_minmax(0,1fr)] gap-[var(--bento-gap)] items-stretch min-h-0">
  <!-- COLUMN 1: Interactive Music Player + Paper-White Quote -->
  <div class="grid grid-cols-1 lg:grid-rows-[minmax(0,1.42fr)_minmax(0,0.9fr)] gap-[var(--bento-gap)] min-h-0">
    <ChaosMusicCard {fxEnabled} />

    <!-- QUOTE (Solid Paper-White #F6F1F4 breakout card) -->
    <section aria-label="Favorite Quote" class="chaos-stagger relative group min-h-0" style="--stagger-idx: 1;">
      <div
        class="pointer-events-none hidden sm:block absolute inset-0 rounded-[22px] bg-main transition-transform duration-300 ease-out"
        style={fxEnabled
          ? 'transform: translate(5px, 6px) rotate(1.2deg);'
          : 'transform: translate(4px, 4px);'}
        aria-hidden="true"
      ></div>
      <div
        use:magneticTilt={{ enabled: fxEnabled, maxTilt: 2.3, restRotate: -1.2 }}
        class="relative h-full rounded-[22px] bg-[#F6F1F4] border border-main px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between transition-[transform,box-shadow] duration-200 ease-out will-change-transform overflow-hidden"
      >
        <div class="flex items-center justify-between gap-2 text-[10px] font-mono tracking-[0.1em]">
          <span class="text-[#6D5E6B]">{sideBQuote.eyebrow}</span>
          <span class="text-[#6D5E6B]">{sideBQuote.pageLabel}</span>
        </div>

        <blockquote class="my-2">
          <p class="text-[clamp(24px,2.4vw,38px)] leading-[1.08] font-extrabold tracking-tight text-[#0C0810]">
            {sideBQuote.text}
          </p>
        </blockquote>

        <p class="text-[10px] font-mono tracking-[0.1em] text-[#5A4C58] uppercase">
          {sideBQuote.attribution}
        </p>
      </div>
    </section>
  </div>

  <!-- COLUMN 2 (SWAPPED HIERARCHY): Tools I Use (TOP) -> Games (BOTTOM, matches Anime) -->
  <div class="grid grid-cols-1 lg:grid-rows-[minmax(0,1fr)_minmax(0,1.32fr)] gap-[var(--bento-gap)] min-h-0">
    <!-- TOP: TOOLS I USE (Real Icons, hairline-separated categories) -->
    <section
      aria-label="Tools I Use"
      class="chaos-card chaos-stagger relative overflow-hidden rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between gap-2.5 min-h-0"
      style="--stagger-idx: 2;"
    >
      <span
        class="pointer-events-none absolute top-0 left-6 w-14 h-[2px] rounded-full bg-main"
        aria-hidden="true"
      ></span>

      <div class="flex items-center justify-between gap-2 shrink-0">
        <h2 class="text-[clamp(16px,1.2vw,19px)] font-extrabold tracking-tight text-white">Tools I Use</h2>
        <span class="text-[10px] font-mono tracking-[0.08em] text-main uppercase">
          DAILY SETUP
        </span>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 min-h-0 justify-evenly">
        {#each sideBToolsGroups as group}
          <div class="py-1.5 first:pt-0 last:pb-0 flex flex-col gap-1.5">
            <span class="text-[9px] font-mono font-bold tracking-[0.12em] text-main uppercase">
              {group.category}
            </span>
            <div class="flex flex-wrap items-center gap-x-4 xl:gap-x-5 gap-y-1.5">
              {#each group.items as tool}
                <span class="inline-flex items-center gap-1.5 text-[clamp(11.5px,0.9vw,13.5px)] font-medium text-white">
                  <ChaosIcon icon={tool.icon} name={tool.label} className="w-[14px] h-[14px]" />
                  <span>{tool.label}</span>
                </span>
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </section>

    <!-- BOTTOM: GAMES (Exact twin layout & height to Anime, real IGDB covers) -->
    <section
      aria-label="Game Highlights"
      class="chaos-card chaos-stagger rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between gap-2.5 min-h-0 overflow-hidden"
      style="--stagger-idx: 4;"
    >
      <div class="flex items-center justify-between gap-2 shrink-0">
        <h2 class="text-[clamp(16px,1.2vw,19px)] font-extrabold tracking-tight text-white">Games</h2>
        <a
          href="/games"
          class="text-[10px] font-mono tracking-[0.06em] text-main hover:text-white transition-colors uppercase"
        >
          {totalGames} LOGGED · /games ↗
        </a>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 min-h-0 justify-evenly">
        {#each games as game}
          <a
            href="/games"
            class="py-1.5 first:pt-0 last:pb-0 flex items-center gap-3.5 group/item min-h-0"
          >
            <div class="w-[clamp(42px,3.6vw,62px)] h-[clamp(56px,7.6vh,88px)] rounded-[8px] overflow-hidden bg-[#1C1628] shrink-0">
              {#if game.cover}
                <img
                  src={game.cover}
                  alt={game.title}
                  width="62"
                  height="88"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-105"
                />
              {/if}
            </div>
            <div class="min-w-0 flex-1 flex flex-col gap-1">
              <h3 class="text-[clamp(13px,1vw,15.5px)] font-bold text-white group-hover/item:text-main transition-colors leading-snug line-clamp-1">
                {game.title}
              </h3>
              <p class="text-[clamp(11px,0.82vw,12.5px)] text-[#C8BAC3] truncate">
                {game.subtitle}
              </p>
              <div class="flex items-center justify-between gap-2 pt-0.5">
                <span
                  class="text-[9.5px] font-mono tracking-[0.08em] uppercase {game.status === 'MASTERED'
                    ? 'text-main font-bold'
                    : game.status === 'WISHLIST'
                      ? 'text-[#8E8995]'
                      : 'text-[#C8BAC3]'}"
                >
                  {game.status}
                </span>
                <span class="text-[10.5px] font-mono font-bold {game.status === 'MASTERED' || game.rating === '5.0' ? 'text-main' : 'text-[#F5E6EB]'}">
                  ★ {game.rating}
                </span>
              </div>
            </div>
          </a>
        {/each}
      </div>
    </section>
  </div>

  <!-- COLUMN 3 (SWAPPED HIERARCHY): Blog (TOP) -> Anime (BOTTOM, matches Games) -->
  <div class="grid grid-cols-1 lg:grid-rows-[minmax(0,1fr)_minmax(0,1.32fr)] gap-[var(--bento-gap)] min-h-0">
    <!-- TOP: BLOG (Elevated above Anime, hairline-divided, zero nested boxes) -->
    <section
      aria-label="Blog Posts"
      class="chaos-card chaos-stagger relative overflow-hidden rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between gap-2.5 min-h-0"
      style="--stagger-idx: 3;"
    >
      <span
        class="pointer-events-none absolute top-0 left-6 w-14 h-[2px] rounded-full bg-main"
        aria-hidden="true"
      ></span>

      <div class="flex items-center justify-between gap-2 shrink-0">
        <h2 class="text-[clamp(16px,1.2vw,19px)] font-extrabold tracking-tight text-white">Blog</h2>
        <span class="text-[10px] font-mono tracking-[0.08em] text-main uppercase">
          {String(blogs.length).padStart(2, '0')} POSTS ↗
        </span>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 min-h-0 justify-evenly">
        {#each featuredBlogs as post, idx}
          <a
            href={post.href ?? `/blog/${post.slug}`}
            class="py-1 first:pt-0 last:pb-0 flex flex-col gap-0.5 group/post"
          >
            <span
              class="text-[8.5px] font-mono tracking-[0.08em] uppercase {idx === 0
                ? 'text-main font-bold'
                : 'text-[#C8BAC3]'}"
            >
              {idx === 0 ? 'LATEST' : formatBlogDate(post.date)}
              {post.readTime ? ` · ${post.readTime.replace(/\s*min\s*read/i, 'M').toUpperCase()}` : ''}
              {post.tags?.[0] ? ` · ${post.tags[0].toUpperCase()}` : ''}
            </span>
            <h3 class="text-[clamp(12.5px,0.95vw,14.5px)] {idx === 0 ? 'font-bold' : 'font-semibold'} text-white group-hover/post:text-main transition-colors line-clamp-1">
              {post.title}
            </h3>
          </a>
        {/each}
      </div>
    </section>

    <!-- BOTTOM: ANIME (EXACT SAME LAYOUT & HEIGHT AS GAMES, with real MAL covers) -->
    <section
      aria-label="Anime Highlights"
      class="chaos-card chaos-stagger rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between gap-2.5 min-h-0 overflow-hidden"
      style="--stagger-idx: 5;"
    >
      <div class="flex items-center justify-between gap-2 shrink-0">
        <h2 class="text-[clamp(16px,1.2vw,19px)] font-extrabold tracking-tight text-white">Anime</h2>
        <a
          href="/mal"
          class="text-[10px] font-mono tracking-[0.06em] text-main hover:text-white transition-colors uppercase"
        >
          {totalAnime} LOGGED · /mal ↗
        </a>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 min-h-0 justify-evenly">
        {#each anime as item}
          <a
            href="/mal"
            class="py-1.5 first:pt-0 last:pb-0 flex items-center gap-3.5 group/item min-h-0"
          >
            <div class="w-[clamp(42px,3.6vw,62px)] h-[clamp(56px,7.6vh,88px)] rounded-[8px] overflow-hidden bg-[#1C1628] shrink-0">
              {#if item.cover}
                <img
                  src={item.cover}
                  alt={item.title}
                  width="62"
                  height="88"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-105"
                />
              {/if}
            </div>
            <div class="min-w-0 flex-1 flex flex-col gap-1">
              <h3 class="text-[clamp(13px,1vw,15.5px)] font-bold text-white group-hover/item:text-main transition-colors leading-snug line-clamp-1">
                {item.title}
              </h3>
              <p class="text-[clamp(11px,0.82vw,12.5px)] text-[#C8BAC3] truncate">
                {item.subtitle}
              </p>
              <div class="flex items-center justify-between gap-2 pt-0.5">
                <span class="text-[9.5px] font-mono font-bold tracking-[0.08em] text-main uppercase">
                  {item.status}
                </span>
                <span class="text-[10.5px] font-mono font-bold text-main">
                  ★ {item.rating}
                </span>
              </div>
            </div>
          </a>
        {/each}
      </div>
    </section>
  </div>
</div>
