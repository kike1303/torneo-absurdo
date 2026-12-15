<script lang="ts">
  import ClapperboardIcon from '@lucide/svelte/icons/clapperboard';
  import ShirtIcon from '@lucide/svelte/icons/shirt';
  import StoreIcon from '@lucide/svelte/icons/store';
  import SwordsIcon from '@lucide/svelte/icons/swords';
  import TrophyIcon from '@lucide/svelte/icons/trophy';
  import UserRoundIcon from '@lucide/svelte/icons/user-round';
  import UsersRoundIcon from '@lucide/svelte/icons/users-round';
  import type { Component } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import type { NavSection } from './nav-section.js';

  // The navigation of the game (026): a tab bar at the bottom of the phone with the five sections
  // and a big icon each, and a row of links in the header from `xl` up (below, the six links and
  // the controls do not fit one row), with replays and friends.
  let {
    variant,
    locale,
    current,
    meHref,
  }: {
    variant: 'bar' | 'top';
    locale: string;
    current: NavSection | null;
    /** The account with a session, or the sign in that comes back to this page. */
    meHref: string;
  } = $props();

  interface Item {
    readonly id: NavSection;
    readonly href: string;
    readonly label: () => string;
    readonly icon: Component;
  }

  const items = $derived.by((): Item[] => {
    const base = `/${locale}`;
    const all: Item[] = [
      { id: 'arena', href: `${base}/`, label: m.nav_arena, icon: SwordsIcon },
      { id: 'botarga', href: `${base}/botarga`, label: m.nav_botarga, icon: ShirtIcon },
      { id: 'replays', href: `${base}/fights`, label: m.nav_replays, icon: ClapperboardIcon },
      { id: 'shop', href: `${base}/shop`, label: m.nav_shop, icon: StoreIcon },
      { id: 'rankings', href: `${base}/leaderboard`, label: m.nav_rankings, icon: TrophyIcon },
      { id: 'friends', href: `${base}/friends`, label: m.nav_friends, icon: UsersRoundIcon },
      { id: 'me', href: meHref, label: m.nav_me, icon: UserRoundIcon },
    ];
    // The phone has room for five: replays live in the arena and friends in "me".
    return variant === 'bar'
      ? all.filter((item) => item.id !== 'replays' && item.id !== 'friends')
      : all.filter((item) => item.id !== 'me');
  });
</script>

{#if variant === 'bar'}
  <nav
    aria-label={m.nav_label()}
    class="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] [view-transition-name:tab-bar] xl:hidden"
    data-testid="game-nav-bar"
  >
    <ul class="mx-auto grid max-w-lg grid-cols-5">
      {#each items as item (item.id)}
        {@const Icon = item.icon}
        {@const on = item.id === current}
        <li>
          <a
            href={item.href}
            aria-current={on ? 'page' : undefined}
            class={[
              'group flex min-h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
              on ? 'text-brand-text' : 'text-muted-foreground hover:text-foreground',
            ]}
            data-testid={`game-nav-${item.id}`}
          >
            <span
              class={[
                'grid h-8 w-12 place-items-center rounded-full transition-[background-color,scale] duration-(--duration-fast)',
                on ? 'bg-brand text-on-brand' : 'group-active:scale-90',
              ]}
            >
              <Icon class="size-5" aria-hidden="true" />
            </span>
            {item.label()}
          </a>
        </li>
      {/each}
    </ul>
  </nav>
{:else}
  <nav aria-label={m.nav_label()} class="hidden xl:block" data-testid="game-nav-top">
    <ul class="flex items-center gap-1">
      {#each items as item (item.id)}
        {@const on = item.id === current}
        <li>
          <a
            href={item.href}
            aria-current={on ? 'page' : undefined}
            class={[
              'inline-flex min-h-11 items-center rounded-md px-3 font-display text-[0.9375rem] font-bold whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring',
              on ? 'bg-muted text-brand-text' : 'text-muted-foreground hover:text-foreground',
            ]}
          >
            {item.label()}
          </a>
        </li>
      {/each}
    </ul>
  </nav>
{/if}
