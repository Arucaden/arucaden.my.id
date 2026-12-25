<script lang="ts">
  import ChaosIcon from './ChaosIcon.svelte';
  import { magneticTilt } from '@/scripts/magneticTilt.ts';
  import type { Project } from '@/types/project.ts';
  import type { Artwork } from '@/types/artwork.ts';
  import type { Experience } from '@/types/experience.ts';
  import type { SocialLink } from '@data/links.ts';
  import type { Certificate } from '@data/certificates.ts';
  import { bentoFeaturedTech, openSourceConfig } from '@data/bento.ts';

  let {
    projects,
    artworks,
    experiences,
    links,
    certificates,
    totalTechCount,
    fxEnabled = true,
    onOpenProjects,
    onOpenArtworks,
    onOpenArtwork,
    onOpenStack,
    onOpenExperience,
  }: {
    projects: Project[];
    artworks: Artwork[];
    experiences: Experience[];
    links: SocialLink[];
    certificates: Certificate[];
    totalTechCount: number;
    fxEnabled?: boolean;
    onOpenProjects: () => void;
    onOpenArtworks: () => void;
    onOpenArtwork: (art: Artwork) => void;
    onOpenStack: () => void;
    onOpenExperience: () => void;
  } = $props();

  let featuredProjects = $derived(projects.slice(0, 2));
  let featuredExperiences = $derived(experiences.slice(0, 2));
  let featuredArtworks = $derived.by(() => {
    const picked = artworks.filter((a) => a.featured);
    return (picked.length >= 3 ? picked : artworks).slice(0, 3);
  });

  let remainingTechCount = $derived(Math.max(0, totalTechCount - bentoFeaturedTech.length));

  function shortLinkLabel(name: string): string {
    switch (name.toLowerCase()) {
      case 'email':
        return 'MAIL';
      case 'linkedin':
        return 'IN';
      case 'github':
        return 'GH';
      case 'itch.io':
        return 'ITCH';
      case 'resume':
        return 'CV ↗';
      default:
        return name.toUpperCase();
    }
  }

  function formatYear(iso: string): string {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : String(d.getFullYear());
  }

  function formatExperienceSub(exp: Experience): string {
    const base = `${exp.company}`;
    if (exp.company.includes('Mega Marine')) return `${base} · Laravel · Docker`;
    if (exp.company.includes('Ariverse')) return `${base} · Unity · .asmdef`;
    return `${base} · ${exp.location}`;
  }

  function shortArtworkTitle(title: string): string {
    return title.replace(/\s+feat\..*$/i, '').replace(/\s*「空崎ヒナ」/, '');
  }
</script>

<div class="bento-page-grid grid grid-cols-1 lg:grid-cols-12 gap-[var(--bento-gap)] items-stretch min-h-0">
  <!-- LEFT COLUMN (5 cols): Profile (#1 Highlight) -> Experience -> Tech Stack -->
  <div class="lg:col-span-5 grid grid-cols-1 lg:grid-rows-[minmax(0,1.22fr)_minmax(0,0.86fr)_minmax(0,1.08fr)] gap-[var(--bento-gap)] min-h-0">
    <!-- #1 FOCUSED: PROFILE -->
    <section aria-label="Profile" class="chaos-stagger relative group min-h-0" style="--stagger-idx: 0;">
      <!-- Solid accent offset backing -->
      <div
        class="pointer-events-none hidden sm:block absolute inset-0 rounded-[22px] bg-main transition-transform duration-300 ease-out"
        style={fxEnabled
          ? 'transform: translate(5px, 6px) rotate(1deg);'
          : 'transform: translate(4px, 4px);'}
        aria-hidden="true"
      ></div>

      <div
        use:magneticTilt={{ enabled: fxEnabled, maxTilt: 2.1, restRotate: -1 }}
        class="relative h-full rounded-[22px] bg-[#130F1D] border-[1.75px] border-white/85 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] shadow-[0_18px_42px_rgba(0,0,0,0.68)] transition-[transform,box-shadow] duration-200 ease-out will-change-transform flex items-stretch overflow-hidden"
      >
        <div class="flex flex-col sm:flex-row items-stretch gap-4 xl:gap-5 w-full min-h-0">
          <!-- Fluid Portrait Avatar -->
          <div class="w-full sm:w-[clamp(112px,9.5vw,170px)] h-[180px] sm:h-full shrink-0 overflow-hidden rounded-[15px] border-[1.5px] border-main bg-[#1A1424]">
            <img
              src="/Me.jpeg"
              alt="Daffa Maulana Satria"
              width="288"
              height="464"
              class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>

          <!-- Bio + Subtle Link Buttons -->
          <div class="flex-1 flex flex-col justify-between gap-2 min-w-0 min-h-0">
            <div class="space-y-1.5 xl:space-y-2.5">
              <h1 class="text-[clamp(20px,1.75vw,31px)] leading-[1.12] font-extrabold tracking-tight text-white">
                Daffa Maulana Satria
              </h1>
              <p class="text-[clamp(12px,0.92vw,14.5px)] leading-[1.48] text-[#F5E6EB]">
                Computer Science graduate. Building games, fullstack apps, and 2D art.
              </p>
              <p class="text-[clamp(11px,0.84vw,13px)] text-[#A99AA4]">
                Off-clock:
                <a
                  href="/mal"
                  class="text-[#C8BAC3] hover:text-white underline decoration-white/20 underline-offset-4 transition-colors"
                >watch anime</a>
                or
                <a
                  href="/games"
                  class="text-[#C8BAC3] hover:text-white underline decoration-white/20 underline-offset-4 transition-colors"
                >play games</a>
              </p>
            </div>

            <!-- Subtle interactive link buttons -->
            <div class="flex flex-wrap items-center gap-1.5 pt-1">
              {#each links as link}
                {@const isResume = link.name.toLowerCase() === 'resume'}
                <a
                  href={link.href}
                  target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel={link.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                  title={link.description}
                  class="inline-flex items-center justify-center rounded-[8px] px-2.5 py-1 text-[clamp(9.5px,0.68vw,10.5px)] font-mono tracking-[0.08em] transition-all duration-150 {isResume
                    ? 'bg-main/15 border border-main/50 text-main font-bold hover:bg-main hover:text-[#08060B]'
                    : 'bg-[#1E182C] border border-white/15 text-[#E8DCE3] hover:border-main/60 hover:text-white'}"
                >
                  {shortLinkLabel(link.name)}
                </a>
              {/each}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TIER 3: EXPERIENCE (2 highlights, hairline divider, zero nested boxes) -->
    <section
      aria-label="Work Experience"
      class="chaos-card chaos-stagger rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between gap-2 min-h-0 overflow-hidden"
      style="--stagger-idx: 1;"
    >
      <div class="flex items-center justify-between gap-2 shrink-0">
        <h2 class="text-[clamp(15px,1.15vw,18px)] font-extrabold tracking-tight text-white">Experience</h2>
        <button
          type="button"
          onclick={onOpenExperience}
          class="text-[10px] font-mono tracking-[0.08em] text-main hover:text-white transition-colors cursor-pointer uppercase"
        >
          ALL {String(experiences.length).padStart(2, '0')} ↗
        </button>
      </div>

      <div class="flex flex-col divide-y divide-white/10 flex-1 min-h-0 justify-evenly">
        {#each featuredExperiences as exp, idx}
          <button
            type="button"
            onclick={onOpenExperience}
            class="w-full text-left py-1.5 first:pt-0 last:pb-0 group cursor-pointer"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <span class="text-[clamp(13px,0.96vw,15px)] font-bold text-white group-hover:text-main transition-colors">
                {exp.role}
              </span>
              <span
                class="text-[clamp(9px,0.65vw,10.5px)] font-mono tracking-[0.06em] uppercase {idx === 0
                  ? 'text-main font-bold'
                  : 'text-[#C8BAC3]'}"
              >
                {exp.period.replace('September', 'SEP').replace('June', 'JUN').replace('December', 'DEC')} · {exp.type}
              </span>
            </div>
            <p class="text-[clamp(11px,0.82vw,12.5px)] text-[#C8BAC3] mt-0.5 truncate">
              {formatExperienceSub(exp)}
            </p>
          </button>
        {/each}
      </div>
    </section>

    <!-- TIER 3: TECH STACK & CERTS (Decorated, 12 real icons, hairline certs) -->
    <section
      aria-label="Tech Stack and Certificates"
      class="chaos-card chaos-stagger relative overflow-hidden rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between gap-2.5 min-h-0"
      style="--stagger-idx: 2;"
    >
      <span
        class="pointer-events-none absolute top-0 left-6 w-14 h-[2px] rounded-full bg-main"
        aria-hidden="true"
      ></span>
      <span
        class="pointer-events-none absolute -bottom-16 -right-12 w-44 h-44 rounded-full bg-main opacity-[0.06] blur-2xl"
        aria-hidden="true"
      ></span>

      <div class="relative flex items-center justify-between gap-2 shrink-0">
        <h2 class="text-[clamp(15px,1.15vw,18px)] font-extrabold tracking-tight text-white">Tech Stack</h2>
        <button
          type="button"
          onclick={onOpenStack}
          class="text-[10px] font-mono tracking-[0.08em] text-main hover:text-white transition-colors cursor-pointer uppercase"
        >
          SHOW MORE (+{remainingTechCount})
        </button>
      </div>

      <!-- 3x4 Real Icon Grid with tinted medallions -->
      <div class="relative grid grid-cols-2 sm:grid-cols-4 gap-x-2 gap-y-2 xl:gap-y-3 my-auto">
        {#each bentoFeaturedTech as item}
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="w-[clamp(22px,2.4vh,28px)] h-[clamp(22px,2.4vh,28px)] rounded-[7px] shrink-0 flex items-center justify-center {item.highlight
                ? 'bg-main/15'
                : 'bg-[#1C162A]'}"
            >
              <ChaosIcon icon={item.icon} name={item.name} className="w-[13px] h-[13px]" accent={item.highlight} />
            </span>
            <span
              class="text-[clamp(11px,0.85vw,13px)] truncate {item.highlight
                ? 'text-white font-semibold'
                : 'text-[#F5E6EB] font-medium'}"
            >
              {item.name}
            </span>
          </div>
        {/each}
      </div>

      <!-- Hairline divider + inline certificates strip -->
      <div class="relative pt-2 border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onclick={onOpenStack}
          class="flex items-center gap-2 min-w-0 text-left group cursor-pointer"
        >
          <span class="w-[3px] h-3.5 rounded-full bg-main shrink-0"></span>
          <span class="text-[clamp(11px,0.82vw,12.5px)] font-semibold text-[#F5E6EB] group-hover:text-white truncate">
            {certificates
              .map((c) =>
                c.name.includes('Unity')
                  ? `Unity Certified Associate (${c.date ?? ''})`
                  : `Udemy Web Dev (${c.date ?? ''})`
              )
              .join(' · ')}
          </span>
        </button>
        <button
          type="button"
          onclick={onOpenStack}
          class="text-[10px] font-mono font-bold text-main hover:text-white shrink-0 transition-colors cursor-pointer uppercase"
        >
          {String(certificates.length).padStart(2, '0')} CERTS ↗
        </button>
      </div>
    </section>
  </div>

  <!-- RIGHT AREA (7 cols): Featured Projects (#2 Secondary Highlight) -> Open Source + Artworks -->
  <div class="lg:col-span-7 grid grid-cols-1 lg:grid-rows-[minmax(0,1.02fr)_minmax(0,1.24fr)] gap-[var(--bento-gap)] min-h-0">
    <!-- #2 SECONDARY HIGHLIGHT: FEATURED PROJECTS (Horizontal 2-col fluid cover grid) -->
    <section aria-label="Featured Projects" class="chaos-stagger relative group min-h-0" style="--stagger-idx: 3;">
      <div
        class="pointer-events-none hidden sm:block absolute inset-0 rounded-[22px] bg-[#1C1428] border border-main/50 transition-transform duration-300 ease-out"
        style={fxEnabled
          ? 'transform: translate(5px, 5px) rotate(0.5deg);'
          : 'transform: translate(3px, 3px);'}
        aria-hidden="true"
      ></div>

      <div
        use:magneticTilt={{ enabled: fxEnabled, maxTilt: 1.4, restRotate: -0.5 }}
        class="relative h-full rounded-[22px] bg-[#120E1A] border-[1.25px] border-main/50 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] shadow-[0_12px_28px_rgba(0,0,0,0.5)] transition-[transform,box-shadow] duration-200 ease-out will-change-transform flex flex-col gap-2.5 min-h-0 overflow-hidden"
      >
        <div class="flex items-center justify-between gap-2 shrink-0">
          <h2 class="text-[clamp(16.5px,1.3vw,21px)] font-extrabold tracking-tight text-white">
            Featured Projects
          </h2>
          <button
            type="button"
            onclick={onOpenProjects}
            class="text-[10px] font-mono tracking-[0.08em] text-main hover:text-white transition-colors cursor-pointer uppercase"
          >
            {String(projects.length).padStart(2, '0')} WORKS ↗
          </button>
        </div>

        <!-- Horizontal 2-column cover grid that scales cleanly on 720p laptop AND 1440p monitor -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-[var(--bento-gap)] flex-1 min-h-0">
          {#each featuredProjects as project, idx}
            <a href={`/projects/${project.slug}`} class="group/card flex flex-col gap-2 min-w-0 min-h-0 h-full">
              <div class="relative aspect-video lg:aspect-auto lg:flex-1 min-h-[140px] lg:min-h-0 w-full overflow-hidden rounded-[13px] bg-[#181220]">
                {#if project.image}
                  <img
                    src={project.image}
                    alt={project.title}
                    width="640"
                    height="360"
                    loading="eager"
                    decoding="async"
                    class="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-[1.03]"
                  />
                {/if}
                <div
                  class="pointer-events-none absolute inset-0"
                  style="background: linear-gradient(180deg, rgba(8,6,11,0.62) 0%, rgba(8,6,11,0.06) 45%, rgba(8,6,11,0.45) 100%);"
                ></div>
                <div class="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2">
                  {#if project.pin || idx === 0}
                    <span class="px-2.5 py-0.5 rounded-full bg-main text-[#08060B] text-[9px] font-mono font-bold tracking-[0.08em] uppercase">
                      PINNED
                    </span>
                  {:else}
                    <span class="text-[9px] font-mono tracking-[0.08em] text-[#F5E6EB] uppercase">
                      HIGHLIGHT #{String(idx + 1).padStart(2, '0')}
                    </span>
                  {/if}
                  <span class="text-[10px] font-mono text-[#F5E6EB]">
                    {formatYear(project.date)}
                  </span>
                </div>
              </div>

              <div class="flex flex-col gap-0.5 min-w-0 shrink-0">
                <h3 class="text-[clamp(14.5px,1.15vw,18px)] font-extrabold text-white group-hover/card:text-main transition-colors truncate">
                  {project.title}
                </h3>
                <p class="text-[clamp(9px,0.68vw,10.5px)] font-mono tracking-[0.08em] text-[#C8BAC3] uppercase truncate">
                  {project.tech.slice(0, 3).join(' · ')}
                  {project.category ? ` · ${project.category}` : ''}
                </p>
              </div>
            </a>
          {/each}
        </div>
      </div>
    </section>

    <!-- BOTTOM SPLIT: Open Source (Decorated, total count only) + Artworks (Tall Gallery) -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-[var(--bento-gap)] min-h-0">
      <!-- OPEN SOURCE -->
      <section
        aria-label="Open Source Contributions"
        class="chaos-card chaos-stagger md:col-span-6 relative overflow-hidden rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col justify-between gap-2.5 min-h-0"
        style="--stagger-idx: 4;"
      >
        <span
          class="pointer-events-none absolute top-0 left-6 w-14 h-[2px] rounded-full bg-main"
          aria-hidden="true"
        ></span>
        <span
          class="pointer-events-none absolute -top-5 -right-5 w-36 h-36 icon-mask bg-white opacity-[0.04]"
          style="-webkit-mask-image: url('/icons/logos--github-icon.svg'); mask-image: url('/icons/logos--github-icon.svg');"
          aria-hidden="true"
        ></span>

        <div class="relative flex items-center justify-between gap-2 shrink-0">
          <h2 class="text-[clamp(15.5px,1.2vw,19px)] font-extrabold tracking-tight text-white">Open Source</h2>
          <a
            href={openSourceConfig.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 text-[10px] font-mono tracking-[0.06em] text-main hover:text-white transition-colors"
          >
            <ChaosIcon icon="/icons/logos--github-icon.svg" name="GitHub" className="w-3 h-3" accent={true} />
            <span>@{openSourceConfig.username} ↗</span>
          </a>
        </div>

        <!-- Total Contribution Count + Language Breakdown Bar -->
        <div class="relative space-y-2 shrink-0">
          <div class="flex items-center gap-3">
            <span class="text-[clamp(30px,3.2vh,44px)] leading-none font-extrabold tracking-tight text-white">
              {openSourceConfig.totalContributions}
            </span>
            <div class="flex flex-col gap-0.5 min-w-0">
              <span class="text-[clamp(9px,0.68vw,10.5px)] font-mono font-bold tracking-[0.08em] text-main uppercase">
                TOTAL CONTRIBUTIONS
              </span>
              <span class="text-[clamp(8.5px,0.65vw,10px)] font-mono tracking-[0.05em] text-[#C8BAC3] uppercase">
                {openSourceConfig.monthlyDelta} · {openSourceConfig.repoCountLabel}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-[3px] h-1 w-full">
            {#each openSourceConfig.languages as lang}
              <span
                class="h-full rounded-full"
                style={`width: ${lang.percent}%; background-color: ${lang.color};`}
                title={`${lang.name} ${lang.percent}%`}
              ></span>
            {/each}
          </div>

          <div class="flex flex-wrap items-center justify-between gap-1.5">
            {#each openSourceConfig.languages as lang}
              <span class="inline-flex items-center gap-1 text-[9px] font-mono text-[#C8BAC3]">
                <span class="w-1.5 h-1.5 rounded-full" style={`background-color: ${lang.color};`}></span>
                <span>{lang.name} {lang.percent}%</span>
              </span>
            {/each}
          </div>
        </div>

        <!-- 3 Hairline-divided Repos -->
        <div class="relative flex flex-col divide-y divide-white/10 pt-2 border-t border-white/10 flex-1 min-h-0 justify-evenly">
          {#each openSourceConfig.repos as repo}
            <a
              href={repo.href}
              target="_blank"
              rel="noopener noreferrer"
              class="py-1 first:pt-0.5 last:pb-0 flex flex-col gap-0.5 group/repo"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[clamp(12px,0.9vw,14px)] font-bold text-white group-hover/repo:text-main transition-colors truncate">
                  {repo.name}
                </span>
                <span
                  class="text-[9px] font-mono shrink-0 {repo.accentStatus
                    ? 'text-main font-bold'
                    : 'text-[#C8BAC3]'}"
                >
                  {repo.status} ↗
                </span>
              </div>
              <p class="text-[clamp(10.5px,0.78vw,12px)] text-[#A99AA4] leading-snug line-clamp-1">
                {repo.description}
              </p>
              <span class="inline-flex items-center gap-1.5 text-[8.5px] font-mono text-[#C8BAC3]">
                <span class="w-1.5 h-1.5 rounded-full" style={`background-color: ${repo.dotColor};`}></span>
                <span>{repo.stackLabel}</span>
              </span>
            </a>
          {/each}
        </div>
      </section>

      <!-- ARTWORKS -->
      <section
        aria-label="Artworks"
        class="chaos-card chaos-stagger md:col-span-6 rounded-[22px] bg-[#110D19] border border-white/10 px-[var(--bento-pad-x)] py-[var(--bento-pad-y)] flex flex-col gap-3 min-h-0"
        style="--stagger-idx: 5;"
      >
        <div class="flex items-center justify-between gap-2 shrink-0">
          <h2 class="text-[clamp(15.5px,1.2vw,19px)] font-extrabold tracking-tight text-white">Artworks</h2>
          <button
            type="button"
            onclick={onOpenArtworks}
            class="text-[10px] font-mono tracking-[0.08em] text-main hover:text-white transition-colors cursor-pointer uppercase"
          >
            {String(artworks.length).padStart(2, '0')} PIECES ↗
          </button>
        </div>

        <div class="grid grid-cols-3 gap-2.5 flex-1 min-h-[210px] lg:min-h-0">
          {#each featuredArtworks as art}
            <button
              type="button"
              onclick={() => onOpenArtwork(art)}
              class="group/art relative overflow-hidden rounded-[12px] bg-[#15101F] text-left cursor-pointer h-full"
            >
              <img
                src={art.image}
                alt={art.title}
                loading="lazy"
                decoding="async"
                class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/art:scale-105"
              />
              <div
                class="pointer-events-none absolute inset-0"
                style="background: linear-gradient(180deg, rgba(8,6,11,0.06) 0%, rgba(8,6,11,0.92) 100%);"
              ></div>
              <span class="relative z-10 flex h-full items-end p-2.5 text-[clamp(11px,0.85vw,13px)] font-bold text-white leading-tight group-hover/art:text-main transition-colors">
                {shortArtworkTitle(art.title)}
              </span>
            </button>
          {/each}
        </div>
      </section>
    </div>
  </div>
</div>
