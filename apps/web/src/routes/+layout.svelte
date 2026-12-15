<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
  import AppHeader from '#lib/components/layout/AppHeader.svelte';
  import { sectionOf } from '#lib/components/layout/nav-section.js';
  import { onNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import { saveThemePreference } from '#lib/features/account/preferences.js';
  import { isSafeNext } from '#lib/features/auth/next.js';
  import { getLocale } from '#lib/paraglide/runtime.js';
  import { m } from '#lib/paraglide/messages.js';
  import { initTheme } from '#lib/theme/theme.svelte.js';

  let { data, children } = $props();

  // "Sign in" comes back to this page: only its path (never the query, which the request
  // controls) and only if it is a safe `next`; never from an error page or the login itself.
  const loginHref = $derived.by(() => {
    const login = `/${getLocale()}/login`;
    const path = page.url.pathname;
    if (page.error || path.endsWith('/login') || !isSafeNext(path)) return login;
    return `${login}?next=${encodeURIComponent(path)}`;
  });

  const section = $derived(sectionOf(page.url.pathname, getLocale()));

  // 026: a game changes screen, it does not reload a page. The View Transitions API crossfades
  // them where the browser has it; with reduced motion the CSS of tokens.css cancels it.
  onNavigate((navigation) => {
    if (!document.startViewTransition) return;
    if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });

  onMount(() => {
    initTheme(data.theme);
    // Hydration signal for e2e (TA-12): set only after mount, never present in the SSR HTML.
    document.documentElement.dataset.hydrated = '';
  });
</script>

<svelte:head>
  <!-- ADR-0009 D8: only the main font is preloaded, and only its latin subset. -->
  <link rel="preload" as="font" type="font/woff2" href={interLatin} crossorigin="anonymous" />
</svelte:head>

<a
  href="#main"
  class="sr-only rounded-md bg-background px-4 py-3 text-foreground outline-none focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
>
  {m.skip_to_content()}
</a>
<AppHeader
  theme={data.theme}
  session={data.session}
  user={data.user}
  {loginHref}
  {section}
  onThemeSave={data.user ? (choice) => saveThemePreference(getLocale(), choice) : undefined}
/>
<main id="main" class="mx-auto max-w-6xl px-4 pt-6 pb-28 md:pt-8 xl:pb-12">
  {@render children()}
</main>
