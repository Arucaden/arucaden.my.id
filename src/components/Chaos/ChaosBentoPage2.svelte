<script lang="ts">
  import ChaosIcon from './ChaosIcon.svelte';
  import type { Blog } from '@/types/blog.ts';
  import { sideBMusic, sideBQuote, sideBToolsGroups } from '@data/bento.ts';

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

<div class="grid grid-cols-1 lg:grid-cols-[392px_1fr_1fr] gap-5 items-stretch">
  <!-- COLUMN 1: Music + Paper-White Quote -->
  <div class="flex flex-col gap-5">
    <!-- MUSIC (100% solid, zero nested boxes) -->
    <section
      aria-label="Music On Repeat"
      class="rounded-[24px] bg-[#110D19] border border-white/10 p-[22px] flex flex-col justify-between gap-4 flex-1"
    >
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-[18px] font-extrabold tracking-tight text-white">Music</h2>
        <span class="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-[0.08em] text-main uppercase">
          <span class="w-1.5 h-1.5 rounded-full bg-main"></span>
          ON REPEAT
        </span>
      </div>

      <!-- Now Playing (directly on card surface, no enclosing box) -->
      <div class="flex items-center gap-4 py-1">
        <div class="relative w-[72px] h-[72px] rounded-2xl bg-[#191224] border border-main/40 shrink-0 flex items-center justify-center">
          <div class="w-11 h-11 rounded-full border-2 border-main flex items-center justify-center">
            <span class="w-2.5 h-2.5 rounded-full bg-main"></span>
          </div>
        </div>
        <div class="min-w-0 flex-1 space-y-1">
          <h3 class="text-[17px] font-bold text-white truncate">
            {sideBMusic.nowPlaying.title}
          </h3>
          <p class="text-[12px] text-[#C8BAC3] truncate">
            {sideBMusic.nowPlaying.artist} · {sideBMusic.nowPlaying.genre}
          </p>
          <div class="flex items-center gap-3 pt-1">
            <div class="flex items-end gap-[3px] h-3.5" aria-hidden="true">
              <span class="w-[3px] h-2 bg-main rounded-full chaos-eq-bar" style="animation-delay: 0s;"></span>
              <span class="w-[3px] h-3.5 bg-main rounded-full chaos-eq-bar" style="animation-delay: 0.2s;"></span>
              <span class="w-[3px] h-2.5 bg-main rounded-full chaos-eq-bar" style="animation-delay: 0.45s;"></span>
              <span class="w-[3px] h-3 bg-main rounded-full chaos-eq-bar" style="animation-delay: 0.15s;"></span>
              <span class="w-[3px] h-1.5 bg-main rounded-full chaos-eq-bar" style="animation-delay: 0.35s;"></span>
            </div>
            <span class="text-[10px] font-mono text-[#C8BAC3]">
              {sideBMusic.nowPlaying.elapsed} / {sideBMusic.nowPlaying.duration}
            </span>
          </div>
        </div>
      </div>

      <!-- Progress track -->
      <div class="w-full h-[3px] rounded-full bg-[#261E34] overflow-hidden">
        <div
          class="h-full rounded-full bg-main"
          style={`width: ${sideBMusic.nowPlaying.progressPercent}%;`}
        ></div>
      </div>

      <!-- Queue (hairline-separated rows, zero nested boxes) -->
      <div class="flex flex-col divide-y divide-white/10">
        {#each sideBMusic.queue as track}
          <div class="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3">
            <span class="text-[13px] font-semibold text-white truncate">{track.title}</span>
            <span class="text-[12px] text-[#A99AA4] shrink-0">{track.artist}</span>
          </div>
        {/each}
      </div>
    </section>

    <!-- QUOTE (Solid Paper-White #F6F1F4 breakout card) -->
    <section aria-label="Favorite Quote" class="relative group">
      <div
        class="pointer-events-none hidden sm:block absolute inset-0 rounded-[24px] bg-main transition-transform duration-300 ease-out"
        style={fxEnabled
          ? 'transform: translate(5px, 6px) rotate(1.2deg);'
          : 'transform: translate(4px, 4px);'}
        aria-hidden="true"
      ></div>
      <div
        class="relative rounded-[24px] bg-[#F6F1F4] border border-main px-7 py-6 min-h-[260px] flex flex-col justify-between transition-transform duration-300 ease-out {fxEnabled
          ? 'sm:-rotate-[1.2deg] sm:group-hover:rotate-0'
          : ''}"
      >
        <div class="flex items-center justify-between gap-2 text-[10px] font-mono tracking-[0.1em]">
          <span class="text-[#6D5E6B]">{sideBQuote.eyebrow}</span>
          <span class="text-[#6D5E6B]">{sideBQuote.pageLabel}</span>
        </div>

        <blockquote class="my-5">
          <p class="text-[32px] sm:text-[36px] leading-[1.08] font-extrabold tracking-tight text-[#0C0810]">
            {sideBQuote.text}
          </p>
        </blockquote>

        <p class="text-[10px] font-mono tracking-[0.1em] text-[#5A4C58] uppercase">
          {sideBQuote.attribution}
        </p>
      </div>
    </section>
  </div>

  <!-- COLUMN 2: Games (identical layout to Anime) + Tools I Use (real icons) -->
  <div class="flex flex-col gap-5">
    <!-- GAMES -->
    <section
      aria-label="Game Highlights"
      class="rounded-[24px] bg-[#110D19] border border-white/10 p-[22px] flex flex-col gap-3.5"
    >
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-[18px] font-extrabold tracking-tight text-white">Games</h2>
        <a
          href="/games"
          class="text-[10px] font-mono tracking-[0.06em] text-main hover:text-white transition-colors uppercase"
        >
          {totalGames} LOGGED · /games ↗
        </a>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 justify-between">
        {#each games as game}
          <a
            href="/games"
            class="py-3 first:pt-0.5 last:pb-0 flex items-center gap-3.5 group/item"
          >
            <div class="w-[60px] h-[84px] rounded-[8px] overflow-hidden bg-[#1C1628] shrink-0">
              {#if game.cover}
                <img
                  src={game.cover}
                  alt={game.title}
                  width="60"
                  height="84"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-105"
                />
              {/if}
            </div>
            <div class="min-w-0 flex-1 flex flex-col gap-1.5">
              <h3 class="text-[15px] font-bold text-white group-hover/item:text-main transition-colors leading-snug line-clamp-1">
                {game.title}
              </h3>
              <p class="text-[12px] text-[#C8BAC3] truncate">
                {game.subtitle}
              </p>
              <div class="flex items-center justify-between gap-2 pt-0.5">
                <span
                  class="text-[10px] font-mono tracking-[0.08em] uppercase {game.status === 'MASTERED'
                    ? 'text-main font-bold'
                    : game.status === 'WISHLIST'
                      ? 'text-[#8E8995]'
                      : 'text-[#C8BAC3]'}"
                >
                  {game.status}
                </span>
                <span class="text-[11px] font-mono font-bold {game.status === 'MASTERED' || game.rating === '5.0' ? 'text-main' : 'text-[#F5E6EB]'}">
                  ★ {game.rating}
                </span>
              </div>
            </div>
          </a>
        {/each}
      </div>
    </section>

    <!-- TOOLS I USE (Real Icons, hairline-separated categories) -->
    <section
      aria-label="Tools I Use"
      class="rounded-[24px] bg-[#110D19] border border-white/10 p-[22px] flex flex-col justify-between gap-3.5 flex-1"
    >
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-[18px] font-extrabold tracking-tight text-white">Tools I Use</h2>
        <span class="text-[10px] font-mono tracking-[0.08em] text-main uppercase">
          DAILY SETUP
        </span>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 justify-between">
        {#each sideBToolsGroups as group}
          <div class="py-3 first:pt-0.5 last:pb-0 flex flex-col gap-2.5">
            <span class="text-[9px] font-mono font-bold tracking-[0.12em] text-main uppercase">
              {group.category}
            </span>
            <div class="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {#each group.items as tool}
                <span class="inline-flex items-center gap-2 text-[13px] font-medium text-white">
                  <ChaosIcon icon={tool.icon} name={tool.label} className="w-[15px] h-[15px]" />
                  <span>{tool.label}</span>
                </span>
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </section>
  </div>

  <!-- COLUMN 3: Anime (identical layout to Games) + Blog -->
  <div class="flex flex-col gap-5">
    <!-- ANIME (EXACT SAME LAYOUT AS GAMES, with real MAL covers) -->
    <section
      aria-label="Anime Highlights"
      class="rounded-[24px] bg-[#110D19] border border-white/10 p-[22px] flex flex-col gap-3.5"
    >
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-[18px] font-extrabold tracking-tight text-white">Anime</h2>
        <a
          href="/mal"
          class="text-[10px] font-mono tracking-[0.06em] text-main hover:text-white transition-colors uppercase"
        >
          {totalAnime} LOGGED · /mal ↗
        </a>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 justify-between">
        {#each anime as item}
          <a
            href="/mal"
            class="py-3 first:pt-0.5 last:pb-0 flex items-center gap-3.5 group/item"
          >
            <div class="w-[60px] h-[84px] rounded-[8px] overflow-hidden bg-[#1C1628] shrink-0">
              {#if item.cover}
                <img
                  src={item.cover}
                  alt={item.title}
                  width="60"
                  height="84"
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-105"
                />
              {/if}
            </div>
            <div class="min-w-0 flex-1 flex flex-col gap-1.5">
              <h3 class="text-[15px] font-bold text-white group-hover/item:text-main transition-colors leading-snug line-clamp-1">
                {item.title}
              </h3>
              <p class="text-[12px] text-[#C8BAC3] truncate">
                {item.subtitle}
              </p>
              <div class="flex items-center justify-between gap-2 pt-0.5">
                <span class="text-[10px] font-mono font-bold tracking-[0.08em] text-main uppercase">
                  {item.status}
                </span>
                <span class="text-[11px] font-mono font-bold text-main">
                  ★ {item.rating}
                </span>
              </div>
            </div>
          </a>
        {/each}
      </div>
    </section>

    <!-- BLOG (Moved to Page 2, hairline-divided, zero nested boxes) -->
    <section
      aria-label="Blog Posts"
      class="rounded-[24px] bg-[#110D19] border border-white/10 p-[22px] flex flex-col justify-between gap-3 flex-1"
    >
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-[18px] font-extrabold tracking-tight text-white">Blog</h2>
        <span class="text-[10px] font-mono tracking-[0.08em] text-main uppercase">
          {String(blogs.length).padStart(2, '0')} POSTS ↗
        </span>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 justify-between">
        {#each featuredBlogs as post, idx}
          <a
            href={post.href ?? `/blog/${post.slug}`}
            class="py-2.5 first:pt-0.5 last:pb-0 flex flex-col gap-1 group/post"
          >
            <span
              class="text-[9px] font-mono tracking-[0.08em] uppercase {idx === 0
                ? 'text-main font-bold'
                : 'text-[#C8BAC3]'}"
            >
              {idx === 0 ? 'LATEST' : formatBlogDate(post.date)}
              {post.readTime ? ` · ${post.readTime.replace(/\s*min\s*read/i, 'M').toUpperCase()}` : ''}
              {post.tags?.[0] ? ` · ${post.tags[0].toUpperCase()}` : ''}
            </span>
            <h3 class="text-[14px] {idx === 0 ? 'font-bold' : 'font-semibold'} text-white group-hover/post:text-main transition-colors line-clamp-1">
              {post.title}
            </h3>
          </a>
        {/each}
      </div>
    </section>
  </div>
</div>
