<script lang="ts">
  import { onMount } from 'svelte';
  import ColorPalettePicker from '@components/Navbar/ColorPalettePicker.svelte';
  import ChaosBentoPage1 from './ChaosBentoPage1.svelte';
  import ChaosBentoPage2, { type SideBAnime, type SideBGame } from './ChaosBentoPage2.svelte';
  import ChaosIcon from './ChaosIcon.svelte';
  import type { Project, ProjectTag } from '@/types/project.ts';
  import type { Blog } from '@/types/blog.ts';
  import type { Artwork } from '@/types/artwork.ts';
  import type { Experience } from '@/types/experience.ts';
  import type { SocialLink } from '@data/links.ts';
  import type { Certificate } from '@data/certificates.ts';
  import type { TechItem } from '@/types/techstack.ts';

  let {
    projects,
    blogs,
    artworks,
    experiences,
    links,
    certificates,
    techTools,
    sideBGames,
    totalGames,
    sideBAnime,
    totalAnime,
  }: {
    projects: Project[];
    blogs: Blog[];
    artworks: Artwork[];
    experiences: Experience[];
    links: SocialLink[];
    certificates: Certificate[];
    techTools: TechItem[];
    sideBGames: SideBGame[];
    totalGames: number;
    sideBAnime: SideBAnime[];
    totalAnime: number;
  } = $props();

  let activePage = $state<1 | 2>(1);
  let fxEnabled = $state(true);
  let showBoot = $state(false);

  type ModalKind = 'projects' | 'artworks' | 'stack' | 'experience' | null;
  let activeModal = $state<ModalKind>(null);
  let lightboxArtwork = $state<Artwork | null>(null);
  let projectFilter = $state<'#all' | ProjectTag>('#all');

  const filterOptions: Array<'#all' | ProjectTag> = ['#all', '#game', '#web', '#mobile'];

  let filteredProjects = $derived.by(() => {
    if (projectFilter === '#all') return projects;
    return projects.filter((p) => p.tags.includes(projectFilter as ProjectTag));
  });

  function switchPage(page: 1 | 2) {
    activePage = page;
    if (typeof window !== 'undefined') {
      const nextHash = page === 2 ? '#side-b' : '';
      if (window.location.hash !== nextHash) {
        history.replaceState(null, '', nextHash || window.location.pathname);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function toggleFx() {
    fxEnabled = !fxEnabled;
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('fx-off', !fxEnabled);
    }
    try {
      localStorage.setItem('arucaden_fx', fxEnabled ? 'on' : 'off');
    } catch (e) {}
  }

  function closeAllOverlays() {
    lightboxArtwork = null;
    activeModal = null;
  }

  function stepLightbox(dir: -1 | 1) {
    if (!lightboxArtwork || artworks.length === 0) return;
    const idx = artworks.findIndex((a) => a.title === lightboxArtwork?.title);
    const nextIdx = (idx + dir + artworks.length) % artworks.length;
    lightboxArtwork = artworks[nextIdx];
  }

  function formatYear(iso: string): string {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : String(d.getFullYear());
  }

  onMount(() => {
    try {
      const savedFx = localStorage.getItem('arucaden_fx');
      if (savedFx === 'off') {
        fxEnabled = false;
        document.body.classList.add('fx-off');
      }
    } catch (e) {}

    const hash = window.location.hash.toLowerCase();
    if (hash === '#side-b' || hash === '#page-2' || hash === '#blogs') {
      activePage = 2;
    } else if (hash === '#projects') {
      activeModal = 'projects';
    } else if (hash === '#artworks') {
      activeModal = 'artworks';
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let bootTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!prefersReduced && !sessionStorage.getItem('arucaden_chaos_boot')) {
        showBoot = true;
        sessionStorage.setItem('arucaden_chaos_boot', '1');
        bootTimer = setTimeout(() => {
          showBoot = false;
        }, 720);
      }
    } catch (e) {}

    const handleKeydown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'Escape') {
        if (lightboxArtwork) {
          lightboxArtwork = null;
        } else if (activeModal) {
          activeModal = null;
        }
        return;
      }

      if (lightboxArtwork) {
        if (e.key === 'ArrowRight') stepLightbox(1);
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        return;
      }

      if (!activeModal) {
        if (e.key === 'ArrowRight' && activePage === 1) switchPage(2);
        if (e.key === 'ArrowLeft' && activePage === 2) switchPage(1);
      }
    };

    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener('keydown', handleKeydown);
      if (bootTimer) clearTimeout(bootTimer);
    };
  });
</script>

<!-- Lightweight Once-Per-Session Slash Boot -->
{#if showBoot}
  <button
    type="button"
    onclick={() => (showBoot = false)}
    class="fixed inset-0 z-[100] bg-[#08060B] flex items-center justify-center overflow-hidden cursor-pointer border-0"
    aria-label="Skip intro animation"
  >
    <span class="chaos-boot-beam absolute left-[-15%] w-[130%] h-[3px] bg-main shadow-[0_0_24px_var(--color-accent-glow)]"></span>
    <span class="relative text-xl font-black tracking-[0.26em] text-white uppercase">
      ARUCADEN
    </span>
  </button>
{/if}

<div class="min-h-screen flex flex-col">
  <!-- TOP BAR: Brand left · ONLY Pill/Dot Page Slider center · FX + Theme Dropdown right -->
  <header class="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-4">
    <nav class="h-11 flex items-center justify-between gap-3" aria-label="Primary Navigation">
      <!-- Brand Wordmark -->
      <a
        href="/"
        onclick={(e) => {
          e.preventDefault();
          closeAllOverlays();
          switchPage(1);
        }}
        class="inline-flex items-center gap-2 text-[15px] sm:text-[16px] font-black tracking-[0.14em] text-white hover:text-main transition-colors uppercase shrink-0"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-main sm:hidden"></span>
        <span>ARUCADEN</span>
      </a>

      <!-- Center: 2-state Page Slider (Pill·Dot on Page 1, Dot·Pill on Page 2) -->
      <div
        role="tablist"
        aria-label="Bento Pages"
        class="h-8 inline-flex items-center gap-2 px-3.5 rounded-full bg-[#110D19] border border-white/10"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activePage === 1}
          aria-label="Page 1: Work & Profile"
          onclick={() => switchPage(1)}
          class="h-2 rounded-full transition-all duration-250 cursor-pointer {activePage === 1
            ? 'w-7 bg-main'
            : 'w-2 bg-white/30 hover:bg-white/55'}"
        ></button>
        <button
          type="button"
          role="tab"
          aria-selected={activePage === 2}
          aria-label="Page 2: Side B (Music, Games, Anime, Tools, Quote, Blog)"
          onclick={() => switchPage(2)}
          class="h-2 rounded-full transition-all duration-250 cursor-pointer {activePage === 2
            ? 'w-7 bg-main'
            : 'w-2 bg-white/30 hover:bg-white/55'}"
        ></button>
      </div>

      <!-- Right: FX Toggle + Theme Dropdown Switcher -->
      <div class="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onclick={toggleFx}
          aria-pressed={fxEnabled}
          class="hidden sm:inline-flex h-8 items-center justify-center px-3 rounded-full bg-[#110D19] border border-white/10 hover:border-white/25 text-[10px] font-mono tracking-[0.12em] text-[#C8BAC3] hover:text-white transition-colors cursor-pointer uppercase"
          title="Toggle motion and ambient effects"
        >
          FX · {fxEnabled ? 'ON' : 'OFF'}
        </button>

        <ColorPalettePicker />
      </div>
    </nav>
  </header>

  <!-- MAIN BENTO STAGE -->
  <main id="main-content" class="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-2 pb-10">
    {#key activePage}
      <div class="chaos-bento-enter">
        {#if activePage === 1}
          <ChaosBentoPage1
            {projects}
            {artworks}
            {experiences}
            {links}
            {certificates}
            totalTechCount={techTools.length}
            {fxEnabled}
            onOpenProjects={() => (activeModal = 'projects')}
            onOpenArtworks={() => (activeModal = 'artworks')}
            onOpenArtwork={(art) => (lightboxArtwork = art)}
            onOpenStack={() => (activeModal = 'stack')}
            onOpenExperience={() => (activeModal = 'experience')}
          />
        {:else}
          <ChaosBentoPage2
            games={sideBGames}
            {totalGames}
            anime={sideBAnime}
            {totalAnime}
            {blogs}
            {fxEnabled}
          />
        {/if}
      </div>
    {/key}
  </main>
</div>

<!-- =========================================================================
     SOLID MODALS (All Projects, All Artworks, Expanded Stack & Certs, Experience)
     ========================================================================= -->
{#if activeModal}
  <div
    class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    onclick={closeAllOverlays}
    onkeydown={(e) => {
      if (e.key === 'Escape') closeAllOverlays();
    }}
  >
    <div
      role="document"
      class="relative w-full max-w-5xl max-h-[86vh] overflow-y-auto rounded-[24px] bg-[#110D19] border border-white/15 p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.9)] custom-scroll"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => e.stopPropagation()}
    >
      <!-- Modal Header -->
      <div class="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-white/10">
        <div>
          <span class="text-[10px] font-mono tracking-[0.12em] text-main uppercase block mb-1">
            {#if activeModal === 'projects'}
              // ALL WORKS ({projects.length})
            {:else if activeModal === 'artworks'}
              // GALLERY ({artworks.length} PIECES)
            {:else if activeModal === 'stack'}
              // TECH STACK ({techTools.length}) & CERTIFICATES ({certificates.length})
            {:else}
              // WORK EXPERIENCE ({experiences.length} ROLES)
            {/if}
          </span>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">
            {#if activeModal === 'projects'}
              Projects Archive
            {:else if activeModal === 'artworks'}
              Artworks Gallery
            {:else if activeModal === 'stack'}
              Technology & Certificates
            {:else}
              Experience Timeline
            {/if}
          </h2>
        </div>

        <button
          type="button"
          onclick={closeAllOverlays}
          class="h-9 px-3.5 rounded-full bg-[#1C1628] border border-white/15 hover:border-main text-[11px] font-mono text-[#F5E6EB] hover:text-main transition-colors cursor-pointer"
        >
          ESC ✕
        </button>
      </div>

      <!-- MODAL CONTENT: PROJECTS -->
      {#if activeModal === 'projects'}
        <div class="flex flex-wrap items-center gap-2 mb-6">
          {#each filterOptions as tag}
            <button
              type="button"
              onclick={() => (projectFilter = tag)}
              class="px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer {projectFilter === tag
                ? 'bg-main text-[#08060B] font-bold'
                : 'bg-[#1A1426] text-[#C8BAC3] hover:text-white'}"
            >
              {tag}
            </button>
          {/each}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {#each filteredProjects as proj}
            <a href={`/projects/${proj.slug}`} class="group flex flex-col gap-2.5">
              <div class="relative aspect-video w-full overflow-hidden rounded-[12px] bg-[#181220]">
                {#if proj.image}
                  <img
                    src={proj.image}
                    alt={proj.title}
                    loading="lazy"
                    decoding="async"
                    class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                {/if}
                <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#08060B]/85 text-[10px] font-mono text-[#F5E6EB]">
                  {formatYear(proj.date)}
                </span>
              </div>
              <div>
                <h3 class="text-[15px] font-bold text-white group-hover:text-main transition-colors">
                  {proj.title}
                </h3>
                <p class="text-[12px] text-[#A99AA4] line-clamp-2 mt-0.5">{proj.description}</p>
                <p class="text-[10px] font-mono text-[#C8BAC3] mt-1.5 uppercase">
                  {proj.tech.slice(0, 4).join(' · ')}
                </p>
              </div>
            </a>
          {/each}
        </div>

      <!-- MODAL CONTENT: ARTWORKS -->
      {:else if activeModal === 'artworks'}
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {#each artworks as art}
            <button
              type="button"
              onclick={() => (lightboxArtwork = art)}
              class="group relative aspect-[3/4] overflow-hidden rounded-[12px] bg-[#15101F] text-left cursor-pointer"
            >
              <img
                src={art.image}
                alt={art.title}
                loading="lazy"
                decoding="async"
                class="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div
                class="pointer-events-none absolute inset-0"
                style="background: linear-gradient(180deg, rgba(8,6,11,0.04) 40%, rgba(8,6,11,0.92) 100%);"
              ></div>
              <div class="relative z-10 h-full flex flex-col justify-end p-3">
                <span class="text-[12px] font-bold text-white group-hover:text-main transition-colors line-clamp-1">
                  {art.title}
                </span>
                <span class="text-[10px] font-mono text-[#C8BAC3]">{art.year}</span>
              </div>
            </button>
          {/each}
        </div>

      <!-- MODAL CONTENT: STACK & CERTS -->
      {:else if activeModal === 'stack'}
        <div class="space-y-7">
          <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-x-4 gap-y-3.5">
            {#each techTools as tool}
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-7 h-7 rounded-lg bg-[#1C162A] flex items-center justify-center shrink-0">
                  <ChaosIcon icon={tool.icon} name={tool.name} className="w-3.5 h-3.5" />
                </span>
                <span class="text-[13px] font-medium text-[#F5E6EB] truncate">{tool.name}</span>
              </div>
            {/each}
          </div>

          {#if certificates.length > 0}
            <div class="pt-6 border-t border-white/10">
              <span class="text-[10px] font-mono tracking-[0.12em] text-main uppercase block mb-3">
                // CERTIFICATES
              </span>
              <div class="flex flex-col divide-y divide-white/10">
                {#each certificates as cert}
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="py-3.5 first:pt-1 last:pb-0 flex items-center justify-between gap-4 group"
                  >
                    <div class="flex items-center gap-3 min-w-0">
                      {#if cert.icon}
                        <img src={cert.icon} alt={cert.issuer} width="20" height="20" class="w-5 h-5 object-contain shrink-0" />
                      {/if}
                      <div class="min-w-0">
                        <p class="text-[14px] font-bold text-white group-hover:text-main transition-colors truncate">
                          {cert.name}
                        </p>
                        <p class="text-[12px] text-[#C8BAC3]">
                          {cert.issuer}{cert.date ? ` · ${cert.date}` : ''}
                        </p>
                      </div>
                    </div>
                    <span class="text-[10px] font-mono text-main shrink-0">VERIFY ↗</span>
                  </a>
                {/each}
              </div>
            </div>
          {/if}
        </div>

      <!-- MODAL CONTENT: EXPERIENCE TIMELINE -->
      {:else if activeModal === 'experience'}
        <div class="flex flex-col divide-y divide-white/10">
          {#each experiences as exp, idx}
            <article class="py-5 first:pt-0 last:pb-0 space-y-2.5">
              <div class="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 class="text-[16px] font-bold text-white">{exp.role}</h3>
                  <p class="text-[13px] text-[#C8BAC3]">
                    {exp.company} · {exp.location}
                  </p>
                </div>
                <span
                  class="text-[10px] font-mono tracking-[0.08em] uppercase {idx === 0
                    ? 'text-main font-bold'
                    : 'text-[#C8BAC3]'}"
                >
                  {exp.period} · {exp.type}
                </span>
              </div>
              <ul class="space-y-1.5 text-[13px] text-[#C8BAC3] leading-relaxed pl-4 list-disc marker:text-main">
                {#each exp.points as point}
                  <li>{point}</li>
                {/each}
              </ul>
            </article>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}

<!-- ARTWORK LIGHTBOX -->
{#if lightboxArtwork}
  <div
    class="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 sm:p-8"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    onclick={() => (lightboxArtwork = null)}
    onkeydown={(e) => {
      if (e.key === 'Escape') lightboxArtwork = null;
    }}
  >
    <div
      role="document"
      class="relative w-full max-w-4xl rounded-[24px] bg-[#110D19] border border-white/15 p-5 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.95)]"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => e.stopPropagation()}
    >
      <div class="grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-6 items-center">
        <div class="overflow-hidden rounded-[14px] bg-[#0B0912] max-h-[68vh] flex items-center justify-center">
          <img
            src={lightboxArtwork.image}
            alt={lightboxArtwork.title}
            class="max-h-[68vh] w-auto object-contain"
          />
        </div>

        <div class="flex flex-col justify-between gap-5 h-full">
          <div class="space-y-4">
            <div class="flex items-start justify-between gap-3">
              <div>
                <span class="text-[10px] font-mono text-main uppercase tracking-[0.12em]">
                  // ARTWORK · {lightboxArtwork.year}
                </span>
                <h3 class="text-xl font-extrabold text-white mt-1">
                  {lightboxArtwork.title}
                </h3>
              </div>
              <button
                type="button"
                onclick={() => (lightboxArtwork = null)}
                class="h-8 px-3 rounded-full bg-[#1C1628] border border-white/15 hover:border-main text-[10px] font-mono text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p class="text-[13.5px] leading-relaxed text-[#C8BAC3]">
              {lightboxArtwork.description}
            </p>

            <div class="flex flex-wrap gap-1.5">
              {#each lightboxArtwork.tags as tag}
                <span class="px-2.5 py-1 rounded-full bg-[#1B1528] text-[10px] font-mono text-[#C8BAC3]">
                  {tag}
                </span>
              {/each}
            </div>
          </div>

          <div class="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onclick={() => stepLightbox(-1)}
              class="px-3.5 py-2 rounded-xl bg-[#1C1628] border border-white/15 hover:border-main text-[11px] font-mono text-[#F5E6EB] hover:text-main transition-colors cursor-pointer"
            >
              ← PREV
            </button>
            <button
              type="button"
              onclick={() => stepLightbox(1)}
              class="px-3.5 py-2 rounded-xl bg-[#1C1628] border border-white/15 hover:border-main text-[11px] font-mono text-[#F5E6EB] hover:text-main transition-colors cursor-pointer"
            >
              NEXT →
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
{/if}
