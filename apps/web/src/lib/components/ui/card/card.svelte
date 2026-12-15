<!-- MODIFICADO: 026 the card is separated by a hairline border (or the stitch) instead of a ring and a shadow, with radius-lg (16 px). -->
<script lang="ts">
  import { cn, type WithElementRef } from '#lib/utils.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    children,
    size = 'default',
    stitched = false,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
    size?: 'default' | 'sm';
    /** 026: the dashed seam of the brand in place of the hairline. */
    stitched?: boolean;
  } = $props();
</script>

<div
  bind:this={ref}
  data-slot="card"
  data-size={size}
  class={cn(
    'group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-lg bg-card py-(--card-spacing) text-sm text-card-foreground',
    stitched ? 'stitch-strong' : 'border border-border',
    '[--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl',
    className,
  )}
  {...restProps}
>
  {@render children?.()}
</div>
