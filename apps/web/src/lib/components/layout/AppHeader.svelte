<script lang="ts">
  import UserBadge from '#lib/components/account/UserBadge.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import { m } from '#lib/paraglide/messages.js';
  import { getLocale } from '#lib/paraglide/runtime.js';
  import type { ThemeChoice } from '#lib/theme/resolve-theme.js';
  import GameNav from './GameNav.svelte';
  import LocaleSwitcher from './LocaleSwitcher.svelte';
  import type { NavSection } from './nav-section.js';
  import ThemeSwitcher from './ThemeSwitcher.svelte';

  // 008 RF-D5: "Sign in", or the alias and the balance, or the session error state. 026: the bar
  // of a game, with the logo, the sections from `xl` up and the coins always in sight.
  let {
    theme,
    session = 'none',
    user = null,
    onThemeSave,
    loginHref,
    section = null,
  }: {
    theme: ThemeChoice;
    /** Built by the layout from a validated path, never from the query (no reflection). */
    loginHref: string;
    session?: 'none' | 'valid' | 'unavailable';
    user?: { display_name: string; balance: number } | null;
    onThemeSave?: (choice: ThemeChoice) => Promise<boolean>;
    /** The section of the page, for the navigation (026). */
    section?: NavSection | null;
  } = $props();

  const locale = $derived(getLocale());
  const meHref = $derived(user ? `/${locale}/account` : loginHref);
</script>

<header
  class="sticky top-0 z-40 border-b border-border bg-background [view-transition-name:app-header]"
  aria-label={m.header_label()}
>
  <div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
    <a
      href={`/${locale}/`}
      aria-label={m.header_home_link()}
      class="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <svg viewBox="0 0 60 60" class="size-9 text-brand" aria-hidden="true">
        <path
          d="M30 2 L36 20 L54 14 L42 30 L58 40 L38 40 L34 58 L26 42 L8 50 L18 32 L2 24 L22 22 Z"
          fill="currentColor"
        />
        <circle cx="30" cy="30" r="9" fill="var(--background)" />
      </svg>
      <span
        class="hidden font-display text-lg leading-none font-extrabold tracking-tight uppercase sm:inline"
      >
        {m.app_name()}
      </span>
    </a>
    <GameNav variant="top" {locale} current={section} {meHref} />
    <div class="ms-auto flex min-w-0 items-center justify-end gap-1" data-testid="header-switchers">
      {#if user}
        <UserBadge
          name={user.display_name}
          balance={user.balance}
          {locale}
          href={`/${locale}/account`}
        />
      {:else if session === 'unavailable'}
        <span class="px-2 text-sm text-muted-foreground" data-testid="header-session-unavailable">
          {m.header_session_unavailable()}
        </span>
      {:else}
        <Button href={loginHref} data-testid="header-sign-in">
          {m.header_sign_in()}
        </Button>
      {/if}
      <LocaleSwitcher signedIn={user !== null} />
      <ThemeSwitcher initial={theme} onSave={onThemeSave} />
    </div>
  </div>
</header>
<GameNav variant="bar" {locale} current={section} {meHref} />
