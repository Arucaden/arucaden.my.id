<script lang="ts">
  let {
    icon,
    name,
    className = 'w-4 h-4',
    accent = false,
  }: {
    icon?: string;
    name: string;
    className?: string;
    accent?: boolean;
  } = $props();

  let isIconify = $derived(Boolean(icon && icon.startsWith('i-')));
  let isSvg = $derived(Boolean(icon && icon.endsWith('.svg')));
</script>

{#if icon}
  {#if isIconify}
    <span
      class={`${icon} ${className} shrink-0 block ${accent ? 'text-main' : 'text-[#E8DCE3]'}`}
      aria-hidden="true"
    ></span>
  {:else if isSvg}
    <span
      class={`icon-mask ${className} shrink-0 ${accent ? 'bg-main' : 'bg-[#E8DCE3]'}`}
      style={`-webkit-mask-image: url('${icon}'); mask-image: url('${icon}');`}
      role="img"
      aria-label={name}
    ></span>
  {:else}
    <img
      src={icon}
      alt={name}
      width="16"
      height="16"
      loading="lazy"
      decoding="async"
      class={`${className} object-contain shrink-0`}
    />
  {/if}
{/if}
