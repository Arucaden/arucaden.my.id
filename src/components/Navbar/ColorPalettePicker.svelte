<script lang="ts">
  import { onMount } from 'svelte';

  const DEFAULT_COLOR = '#FF3B69';

  const presets = [
    { name: 'Crimson', hex: '#FF3B69' },
    { name: 'Cyan', hex: '#00F0FF' },
    { name: 'Emerald', hex: '#00FF9D' },
    { name: 'Violet', hex: '#A855F7' },
    { name: 'Solar', hex: '#FFB800' },
    { name: 'Blue', hex: '#3B82F6' },
    { name: 'Sakura', hex: '#FF69B4' },
    { name: 'Matrix', hex: '#22C55E' },
  ];

  let isOpen = $state(false);
  let activeHex = $state(DEFAULT_COLOR);
  let containerEl: HTMLElement | null = $state(null);

  let activePresetName = $derived.by(() => {
    const match = presets.find((p) => p.hex.toLowerCase() === activeHex.toLowerCase());
    return (match?.name ?? 'Custom').toUpperCase();
  });

  function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const cleanHex = hex.replace(/^#/, '');
    if (cleanHex.length === 3) {
      const r = parseInt(cleanHex[0] + cleanHex[0], 16);
      const g = parseInt(cleanHex[1] + cleanHex[1], 16);
      const b = parseInt(cleanHex[2] + cleanHex[2], 16);
      if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
      return { r, g, b };
    }
    if (cleanHex.length === 6) {
      const r = parseInt(cleanHex.substring(0, 2), 16);
      const g = parseInt(cleanHex.substring(2, 4), 16);
      const b = parseInt(cleanHex.substring(4, 6), 16);
      if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
      return { r, g, b };
    }
    return null;
  }

  function applyColor(hex: string, save = true) {
    const rgb = hexToRgb(hex);
    if (!rgb) return;

    activeHex = hex.toUpperCase();

    const tertiaryR = Math.round(rgb.r * 0.58);
    const tertiaryG = Math.round(rgb.g * 0.58);
    const tertiaryB = Math.round(rgb.b * 0.58);

    const shadeR = Math.round(rgb.r * 0.63);
    const shadeG = Math.round(rgb.g * 0.63);
    const shadeB = Math.round(rgb.b * 0.63);

    const root = document.documentElement;
    root.style.setProperty('--color-main', hex);
    root.style.setProperty('--color-main-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    root.style.setProperty('--color-secondary', hex);
    root.style.setProperty('--color-secondary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    root.style.setProperty('--color-tertiary-rgb', `${tertiaryR}, ${tertiaryG}, ${tertiaryB}`);
    root.style.setProperty('--color-main-shade-rgb', `${shadeR}, ${shadeG}, ${shadeB}`);
    root.style.setProperty('--color-accent', hex);
    root.style.setProperty('--color-accent-glow', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`);

    if (save && typeof window !== 'undefined') {
      try {
        localStorage.setItem('arucaden_theme_color', hex);
      } catch (e) {}
    }

    window.dispatchEvent(
      new CustomEvent('theme-color-change', {
        detail: { hex, r: rgb.r, g: rgb.g, b: rgb.b },
      })
    );
  }

  function resetDefault() {
    applyColor(DEFAULT_COLOR);
  }

  onMount(() => {
    try {
      const saved = localStorage.getItem('arucaden_theme_color');
      if (saved) {
        applyColor(saved, false);
      }
    } catch (e) {}

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (containerEl && !containerEl.contains(target)) {
        isOpen = false;
      }
    };

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        isOpen = false;
      }
    };

    window.addEventListener('click', handleClickOutside);
    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener('click', handleClickOutside);
      window.removeEventListener('keydown', handleKeydown);
    };
  });
</script>

<div bind:this={containerEl} class="relative inline-block">
  <button
    type="button"
    onclick={(e) => {
      e.stopPropagation();
      isOpen = !isOpen;
    }}
    class="h-8 inline-flex items-center gap-2 px-3 rounded-full bg-[#110D19] border border-white/20 hover:border-main/60 transition-colors duration-200 cursor-pointer select-none"
    title="Switch Accent Theme"
    aria-label="Theme Color Picker"
    aria-expanded={isOpen}
    aria-haspopup="menu"
  >
    <span class="w-2 h-2 rounded-full bg-main shrink-0"></span>
    <span class="text-[10px] font-mono tracking-[0.12em] text-[#F5E6EB] uppercase">
      {activePresetName}
    </span>
    <svg
      width="10"
      height="6"
      viewBox="0 0 10 6"
      fill="none"
      class="text-[#C8BAC3] transition-transform duration-200 shrink-0 {isOpen ? 'rotate-180' : ''}"
      aria-hidden="true"
    >
      <path
        d="M1 1.25L5 5L9 1.25"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>

  {#if isOpen}
    <div
      role="menu"
      tabindex="-1"
      class="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-[#110D19] border border-white/15 p-3.5 shadow-[0_18px_48px_rgba(0,0,0,0.88)] z-50"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => {
        if (e.key === 'Escape') isOpen = false;
      }}
    >
      <div class="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
        <span class="text-[10px] font-mono font-bold text-[#C8BAC3] tracking-[0.12em] uppercase">
          Theme (8 Presets)
        </span>
        <button
          type="button"
          onclick={resetDefault}
          class="text-[10px] font-mono text-main hover:text-white transition-colors cursor-pointer"
        >
          RESET
        </button>
      </div>

      <div class="grid grid-cols-2 gap-1.5">
        {#each presets as preset}
          {@const isSelected = activeHex.toLowerCase() === preset.hex.toLowerCase()}
          <button
            type="button"
            role="menuitemradio"
            aria-checked={isSelected}
            onclick={() => {
              applyColor(preset.hex);
              isOpen = false;
            }}
            class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border transition-all duration-150 cursor-pointer text-left {isSelected
              ? 'border-main bg-[#1C1428] text-white'
              : 'border-white/10 bg-[#171222] text-[#C8BAC3] hover:border-white/25 hover:text-white'}"
          >
            <span class="flex items-center gap-2 min-w-0">
              <span
                class="w-2.5 h-2.5 rounded-full shrink-0"
                style="background-color: {preset.hex};"
              ></span>
              <span class="text-[11px] font-mono truncate">{preset.name}</span>
            </span>
            {#if isSelected}
              <span class="text-[10px] font-mono text-main shrink-0">✓</span>
            {/if}
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>
