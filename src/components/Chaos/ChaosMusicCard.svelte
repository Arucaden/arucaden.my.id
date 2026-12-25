<script lang="ts">
  import { onDestroy } from 'svelte';
  import { sideBMusic, type MusicTrack } from '@data/bento.ts';

  let { fxEnabled = true }: { fxEnabled?: boolean } = $props();

  interface ResolvedPreview {
    previewUrl: string | null;
    artworkUrl: string | null;
  }

  interface YTPlayerInstance {
    playVideo: () => void;
    pauseVideo: () => void;
    nextVideo: () => void;
    previousVideo: () => void;
    playVideoAt?: (index: number) => void;
    getPlaylistIndex?: () => number;
    seekTo: (seconds: number, allowSeekAhead: boolean) => void;
    getCurrentTime: () => number;
    getDuration: () => number;
    getVideoData: () => { title?: string; author?: string; video_id?: string };
    destroy: () => void;
  }

  const tracks: MusicTrack[] = sideBMusic.tracks;
  const hasYouTubePlaylist = Boolean(sideBMusic.youtubePlaylistId);

  let activeIndex = $state(0);
  let isPlaying = $state(false);
  let isLoading = $state(false);
  let statusNote = $state(hasYouTubePlaylist ? 'YT PLAYLIST' : '30S PREVIEW');
  let currentTime = $state(0);
  let duration = $state(30);
  let dynamicTitle = $state('');
  let dynamicArtist = $state('');
  let dynamicArtwork = $state<string | null>(null);
  let artworkByQuery = $state<Record<string, string | null>>({});

  let audioEl: HTMLAudioElement | null = null;
  let previewCache = new Map<string, ResolvedPreview>();
  let ytHostEl: HTMLDivElement | null = $state(null);
  let ytPlayer: YTPlayerInstance | null = null;
  let ytPollTimer: ReturnType<typeof setInterval> | null = null;

  let currentTrack = $derived(tracks[activeIndex] ?? tracks[0]);
  let displayTitle = $derived(dynamicTitle || currentTrack.title);
  let displayArtist = $derived(
    dynamicArtist || `${currentTrack.artist} · ${currentTrack.genre}`
  );
  let currentArtwork = $derived(
    dynamicArtwork || (artworkByQuery[currentTrack.query] ?? null)
  );
  let progressPercent = $derived(
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0
  );

  function formatTime(secs: number): string {
    if (!Number.isFinite(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  async function resolveItunesPreview(track: MusicTrack): Promise<ResolvedPreview> {
    const cached = previewCache.get(track.query);
    if (cached) return cached;

    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(track.query)}&entity=song&limit=1`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('iTunes search failed');
      const data = (await res.json()) as {
        results?: Array<{ previewUrl?: string; artworkUrl100?: string }>;
      };
      const first = data.results?.[0];
      const resolved: ResolvedPreview = {
        previewUrl: first?.previewUrl ?? null,
        artworkUrl: first?.artworkUrl100
          ? first.artworkUrl100.replace('100x100bb', '200x200bb')
          : null,
      };
      previewCache.set(track.query, resolved);
      artworkByQuery = { ...artworkByQuery, [track.query]: resolved.artworkUrl };
      return resolved;
    } catch {
      const empty: ResolvedPreview = { previewUrl: null, artworkUrl: null };
      previewCache.set(track.query, empty);
      return empty;
    }
  }

  function ensureAudio(): HTMLAudioElement {
    if (!audioEl) {
      audioEl = new Audio();
      audioEl.preload = 'none';
      audioEl.volume = 0.65;
      audioEl.addEventListener('timeupdate', () => {
        if (!audioEl) return;
        currentTime = audioEl.currentTime;
        if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
          duration = audioEl.duration;
        }
      });
      audioEl.addEventListener('ended', () => {
        void selectTrack((activeIndex + 1) % tracks.length, true);
      });
      audioEl.addEventListener('pause', () => {
        isPlaying = false;
      });
      audioEl.addEventListener('play', () => {
        isPlaying = true;
      });
    }
    return audioEl;
  }

  async function loadYouTubePlaylistAndPlay(startIndex?: number) {
    if (ytPlayer) {
      if (typeof startIndex === 'number') {
        ytPlayer.playVideoAt?.(startIndex);
        return;
      }
      if (isPlaying) {
        ytPlayer.pauseVideo();
      } else {
        ytPlayer.playVideo();
      }
      return;
    }

    isLoading = true;
    const win = window as unknown as {
      YT?: {
        Player: new (
          el: HTMLElement,
          opts: Record<string, unknown>
        ) => YTPlayerInstance;
        PlayerState?: { PLAYING: number; PAUSED: number; ENDED: number };
      };
      onYouTubeIframeAPIReady?: () => void;
    };

    const mountPlayer = () => {
      if (!ytHostEl || !win.YT) return;
      ytPlayer = new win.YT.Player(ytHostEl, {
        height: '1',
        width: '1',
        playerVars: {
          listType: 'playlist',
          list: sideBMusic.youtubePlaylistId,
          index: startIndex ?? activeIndex,
          controls: 0,
          rel: 0,
          autoplay: 1,
        },
        events: {
          onReady: (ev: { target: YTPlayerInstance }) => {
            isLoading = false;
            if (typeof startIndex === 'number') {
              ev.target.playVideoAt?.(startIndex);
            } else {
              ev.target.playVideo();
            }
          },
          onStateChange: (ev: { data: number; target: YTPlayerInstance }) => {
            const playingState = win.YT?.PlayerState?.PLAYING ?? 1;
            isPlaying = ev.data === playingState;
            const info = ev.target.getVideoData?.();
            if (info?.title) dynamicTitle = info.title;
            if (info?.author) dynamicArtist = info.author;
            if (info?.video_id) {
              dynamicArtwork = `https://i.ytimg.com/vi/${info.video_id}/hqdefault.jpg`;
            }
            const plIndex = ev.target.getPlaylistIndex?.();
            if (typeof plIndex === 'number' && plIndex >= 0 && plIndex < tracks.length) {
              activeIndex = plIndex;
            }
            if (isPlaying && !ytPollTimer) {
              ytPollTimer = setInterval(() => {
                if (!ytPlayer) return;
                currentTime = ytPlayer.getCurrentTime?.() || 0;
                const d = ytPlayer.getDuration?.() || 0;
                if (d > 0) duration = d;
              }, 500);
            }
          },
        },
      });
    };

    if (win.YT?.Player) {
      mountPlayer();
      return;
    }

    win.onYouTubeIframeAPIReady = mountPlayer;
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    }
  }

  async function selectTrack(idx: number, autoPlay = true) {
    activeIndex = idx;
    dynamicTitle = '';
    dynamicArtist = '';
    dynamicArtwork = null;
    currentTime = 0;
    duration = 30;

    if (hasYouTubePlaylist) {
      if (autoPlay) {
        await loadYouTubePlaylistAndPlay(idx);
      }
      return;
    }

    const audio = ensureAudio();
    audio.pause();
    isPlaying = false;

    if (!autoPlay) return;

    isLoading = true;
    statusNote = 'LOADING...';
    const resolved = await resolveItunesPreview(tracks[idx]);
    isLoading = false;

    if (!resolved.previewUrl) {
      statusNote = 'UNAVAILABLE';
      return;
    }

    statusNote = '30S PREVIEW';
    audio.src = resolved.previewUrl;
    try {
      await audio.play();
    } catch {
      statusNote = 'CLICK PLAY';
      isPlaying = false;
    }
  }

  async function togglePlay() {
    if (hasYouTubePlaylist) {
      await loadYouTubePlaylistAndPlay();
      return;
    }

    const audio = ensureAudio();
    if (isPlaying) {
      audio.pause();
      return;
    }

    if (audio.src && currentTime > 0 && currentTime < duration) {
      try {
        await audio.play();
        return;
      } catch {
        // fall through to reload
      }
    }

    await selectTrack(activeIndex, true);
  }

  function stepTrack(dir: -1 | 1) {
    if (hasYouTubePlaylist && ytPlayer) {
      if (dir === 1) ytPlayer.nextVideo();
      else ytPlayer.previousVideo();
      return;
    }
    const next = (activeIndex + dir + tracks.length) % tracks.length;
    void selectTrack(next, true);
  }

  function seek(e: MouseEvent) {
    const bar = e.currentTarget as HTMLElement;
    const rect = bar.getBoundingClientRect();
    if (!rect.width || duration <= 0) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * duration;
    currentTime = targetSec;

    if (hasYouTubePlaylist && ytPlayer) {
      ytPlayer.seekTo(targetSec, true);
    } else if (audioEl && audioEl.src) {
      audioEl.currentTime = targetSec;
    }
  }

  onDestroy(() => {
    if (audioEl) {
      audioEl.pause();
      audioEl.src = '';
    }
    if (ytPollTimer) clearInterval(ytPollTimer);
    if (ytPlayer) {
      try {
        ytPlayer.destroy();
      } catch {}
    }
  });
</script>

<section
  aria-label="Music On Repeat"
  class="chaos-card chaos-stagger rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between gap-3 min-h-0 h-full overflow-hidden"
  style="--stagger-idx: 0;"
>
  {#if hasYouTubePlaylist}
    <div bind:this={ytHostEl} class="sr-only" aria-hidden="true"></div>
  {/if}

  <div class="flex items-center justify-between gap-2 shrink-0">
    <h2 class="text-[clamp(16px,1.2vw,19px)] font-extrabold tracking-tight text-white">Music</h2>
    <span class="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-[0.08em] text-main uppercase">
      <span class="w-1.5 h-1.5 rounded-full bg-main {isPlaying ? 'animate-pulse' : ''}"></span>
      {isPlaying ? 'PLAYING' : statusNote}
    </span>
  </div>

  <!-- Now Playing + Interactive Controls (directly on solid bento, zero nested box) -->
  <div class="flex items-center gap-3.5 shrink-0">
    <button
      type="button"
      onclick={togglePlay}
      class="group/disc relative w-[clamp(56px,6.2vh,74px)] h-[clamp(56px,6.2vh,74px)] rounded-2xl bg-[#191224] border border-main/40 hover:border-main shrink-0 flex items-center justify-center overflow-hidden cursor-pointer transition-colors"
      aria-label={isPlaying ? 'Pause music' : 'Play music'}
      title={isPlaying ? 'Pause' : 'Play preview'}
    >
      {#if currentArtwork}
        <img
          src={currentArtwork}
          alt={displayTitle}
          class="w-full h-full object-cover opacity-85 group-hover/disc:opacity-55 transition-opacity {isPlaying && fxEnabled ? 'chaos-vinyl-spin rounded-full scale-90' : ''}"
        />
        <span class="absolute inset-0 flex items-center justify-center bg-black/25">
          {#if isLoading}
            <span class="w-4 h-4 rounded-full border-2 border-main border-t-transparent animate-spin"></span>
          {:else if isPlaying}
            <span class="i-ri-pause-fill w-5 h-5 text-white drop-shadow"></span>
          {:else}
            <span class="i-ri-play-fill w-5 h-5 text-white drop-shadow translate-x-[1px]"></span>
          {/if}
        </span>
      {:else}
        <div
          class="w-10 h-10 rounded-full border-2 border-main flex items-center justify-center {isPlaying && fxEnabled ? 'chaos-vinyl-spin' : ''}"
        >
          {#if isLoading}
            <span class="w-3.5 h-3.5 rounded-full border-2 border-main border-t-transparent animate-spin"></span>
          {:else if isPlaying}
            <span class="i-ri-pause-fill w-4 h-4 text-main"></span>
          {:else}
            <span class="i-ri-play-fill w-4 h-4 text-main translate-x-[1px]"></span>
          {/if}
        </div>
      {/if}
    </button>

    <div class="min-w-0 flex-1 space-y-1">
      <h3 class="text-[clamp(14.5px,1.15vw,17px)] font-bold text-white truncate">
        {displayTitle}
      </h3>
      <p class="text-[12px] text-[#C8BAC3] truncate">
        {displayArtist}
      </p>

      <div class="flex items-center justify-between gap-2 pt-0.5">
        <div class="flex items-center gap-2.5">
          <div class="flex items-end gap-[2.5px] h-3" aria-hidden="true">
            <span
              class="w-[2.5px] h-2 bg-main rounded-full {isPlaying && fxEnabled ? 'chaos-eq-bar' : 'opacity-45'}"
              style="animation-delay: 0s;"
            ></span>
            <span
              class="w-[2.5px] h-3 bg-main rounded-full {isPlaying && fxEnabled ? 'chaos-eq-bar' : 'opacity-45'}"
              style="animation-delay: 0.2s;"
            ></span>
            <span
              class="w-[2.5px] h-2 bg-main rounded-full {isPlaying && fxEnabled ? 'chaos-eq-bar' : 'opacity-45'}"
              style="animation-delay: 0.45s;"
            ></span>
            <span
              class="w-[2.5px] h-2.5 bg-main rounded-full {isPlaying && fxEnabled ? 'chaos-eq-bar' : 'opacity-45'}"
              style="animation-delay: 0.15s;"
            ></span>
          </div>
          <span class="text-[10px] font-mono text-[#C8BAC3] tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div class="flex items-center gap-1">
          <button
            type="button"
            onclick={() => stepTrack(-1)}
            class="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#C8BAC3] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Previous track"
          >
            <span class="i-ri-skip-back-fill w-3.5 h-3.5"></span>
          </button>
          <button
            type="button"
            onclick={togglePlay}
            class="w-6 h-6 rounded-full inline-flex items-center justify-center text-main hover:bg-main/15 transition-colors cursor-pointer"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            <span class="{isPlaying ? 'i-ri-pause-fill' : 'i-ri-play-fill'} w-3.5 h-3.5"></span>
          </button>
          <button
            type="button"
            onclick={() => stepTrack(1)}
            class="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#C8BAC3] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Next track"
          >
            <span class="i-ri-skip-forward-fill w-3.5 h-3.5"></span>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Interactive Seek Bar -->
  <button
    type="button"
    onclick={seek}
    class="group/seek w-full py-1 cursor-pointer shrink-0"
    aria-label="Seek audio position"
  >
    <span class="block w-full h-[3px] group-hover/seek:h-[5px] transition-all rounded-full bg-[#261E34] overflow-hidden">
      <span
        class="block h-full rounded-full bg-main transition-[width] duration-150"
        style={`width: ${progressPercent}%;`}
      ></span>
    </span>
  </button>

  <!-- Clickable Hairline-Divided Queue -->
  <div class="flex flex-col divide-y divide-white/10 flex-1 min-h-0 justify-evenly">
    {#each tracks as track, idx}
      {@const isCurrent = idx === activeIndex}
      <button
        type="button"
        onclick={() => selectTrack(idx, true)}
        class="w-full py-1.5 flex items-center justify-between gap-3 text-left group/track cursor-pointer"
      >
        <span class="flex items-center gap-2 min-w-0">
          <span
            class="text-[9.5px] font-mono w-4 shrink-0 {isCurrent
              ? 'text-main font-bold'
              : 'text-[#7F707B]'}"
          >
            {isCurrent && isPlaying ? '▶' : String(idx + 1).padStart(2, '0')}
          </span>
          <span
            class="text-[clamp(12px,0.95vw,13.5px)] truncate transition-colors {isCurrent
              ? 'text-main font-bold'
              : 'text-white font-semibold group-hover/track:text-main'}"
          >
            {track.title}
          </span>
        </span>
        <span class="text-[11.5px] text-[#A99AA4] shrink-0 truncate max-w-[40%]">
          {track.artist}
        </span>
      </button>
    {/each}
  </div>
</section>
