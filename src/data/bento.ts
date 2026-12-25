import { findTechItem, type TechName } from './techstack.ts';

export interface OpenSourceRepo {
  name: string;
  href: string;
  description: string;
  stackLabel: string;
  status: string;
  dotColor: string;
  accentStatus?: boolean;
}

export interface LanguageStat {
  name: string;
  percent: number;
  color: string;
}

export const openSourceConfig = {
  username: 'Arucaden',
  profileUrl: 'https://github.com/Arucaden',
  totalContributions: 148,
  monthlyDelta: '+24 THIS MONTH',
  repoCountLabel: '03 REPOS',
  languages: [
    { name: 'TS', percent: 42, color: 'var(--color-main)' },
    { name: 'C#', percent: 28, color: '#8E6BF6' },
    { name: 'PHP', percent: 18, color: '#F09D51' },
    { name: 'QML', percent: 12, color: '#58A6FF' },
  ] satisfies LanguageStat[],
  repos: [
    {
      name: 'Arucaden/arucaden.my.id',
      href: 'https://github.com/Arucaden/arucaden.my.id',
      description: 'Personal portfolio built with Astro 5 & Svelte 5',
      stackLabel: 'TYPESCRIPT · ASTRO · SVELTE',
      status: 'PUBLIC',
      dotColor: 'var(--color-main)',
      accentStatus: true,
    },
    {
      name: 'Arucaden/hakuspace',
      href: 'https://github.com/Arucaden/hakuspace',
      description: 'Arch Linux, Niri compositor & Quickshell desktop dotfiles',
      stackLabel: 'QML · NIRI · SHELL',
      status: 'ACTIVE',
      dotColor: '#58A6FF',
    },
    {
      name: 'doniwyk/siruwa',
      href: 'https://github.com/doniwyk/siruwa',
      description: 'Room booking & reservation system web contribution',
      stackLabel: 'PHP · LARAVEL · CONTRIB',
      status: 'MERGED',
      dotColor: '#F09D51',
    },
  ] satisfies OpenSourceRepo[],
};

export interface BentoTechEntry {
  name: TechName;
  icon: string;
  highlight: boolean;
}

const primaryTechOrder: readonly TechName[] = [
  'Unity',
  'Laravel',
  'React',
  'Astro',
  'Svelte',
  'Arch',
  'Tailwind',
  'TypeScript',
  'Docker',
  'Drizzle',
  'Figma',
  'Aseprite',
];

const highlightedTechSet: ReadonlySet<TechName> = new Set<TechName>([
  'Unity',
  'Laravel',
  'React',
  'Arch',
  'TypeScript',
]);

export const bentoFeaturedTech: BentoTechEntry[] = primaryTechOrder.map((name) => {
  const found = findTechItem(name);
  return {
    name,
    icon: found?.icon ?? '',
    highlight: highlightedTechSet.has(name),
  };
});

export interface ToolItem {
  label: string;
  icon: string;
}

export interface ToolGroup {
  category: string;
  items: ToolItem[];
}

export const sideBToolsGroups: ToolGroup[] = [
  {
    category: 'OS & INFRA',
    items: [
      { label: 'Arch Linux', icon: '/icons/simple-icons--archlinux.svg' },
      { label: 'Docker', icon: '/icons/simple-icons--docker.svg' },
      { label: 'GitHub', icon: '/icons/logos--github-icon.svg' },
    ],
  },
  {
    category: 'CODE & ENGINE',
    items: [
      { label: 'Unity', icon: '/icons/simple-icons--unity.svg' },
      { label: 'Astro', icon: '/icons/simple-icons--astro.svg' },
      { label: 'Svelte', icon: '/icons/simple-icons--svelte.svg' },
      { label: 'TS', icon: '/icons/simple-icons--typescript.svg' },
    ],
  },
  {
    category: 'ART & DESIGN',
    items: [
      { label: 'Aseprite', icon: '/icons/simple-icons--aseprite.svg' },
      { label: 'Figma', icon: '/icons/simple-icons--figma.svg' },
      { label: 'Blender', icon: '/icons/simple-icons--blender.svg' },
      { label: 'Ps', icon: '/icons/simple-icons--adobephotoshop.svg' },
    ],
  },
];

export interface MusicTrack {
  title: string;
  artist: string;
  genre: string;
  query: string;
  youtubeId?: string;
}

export const sideBMusic = {
  /**
   * Optional: Paste any public YouTube / YouTube Music playlist ID (e.g. 'PL...')
   * to play full-length songs via the free no-key YouTube IFrame Player API.
   * When empty, the player uses the free no-key iTunes Search API for instant 30s audio previews.
   */
  youtubePlaylistId: '',
  playlistUrl: '',
  tracks: [
    {
      title: 'Seisyun Complex',
      artist: 'Kessoku Band',
      genre: 'J-Rock',
      query: 'Kessoku Band Seisyun Complex',
    },
    {
      title: 'Hitchcock',
      artist: 'Yorushika',
      genre: 'J-Rock',
      query: 'Yorushika Hitchcock',
    },
    {
      title: 'Kaikai Kitan',
      artist: 'Eve',
      genre: 'Anime Rock',
      query: 'Eve Kaikai Kitan',
    },
    {
      title: "Une vie à t'aimer",
      artist: 'Lorien Testard',
      genre: 'Game OST',
      query: "Lorien Testard Une vie a t'aimer",
    },
  ] satisfies MusicTrack[],
};

export const sideBQuote = {
  eyebrow: '// QUOTE',
  pageLabel: 'SIDE B · 02 / 02',
  text: '“Hesitation is defeat.”',
  attribution: 'ISSHIN, THE SWORD SAINT · SEKIRO',
};
