<script lang="ts">
  import CoinsIcon from '@lucide/svelte/icons/coins';
  import { formatCoins } from '#lib/i18n/format.js';
  import type { Locale } from '#lib/i18n/locale.js';
  import { m } from '#lib/paraglide/messages.js';

  // The alias (data, not a message) and the balance (Intl) of the header, linked to the account
  // (008 RF-D5). 026: the coins are a gold pill, always in sight; the alias shows from `2xl` up and
  // `title` keeps it whole.
  let {
    name,
    balance,
    locale,
    href,
  }: { name: string; balance: number; locale: Locale; href: string } = $props();

  const coins = $derived(m.coins_amount({ amount: formatCoins(balance, locale) }));
</script>

<a
  {href}
  class="inline-flex min-h-11 max-w-full min-w-0 items-center gap-2 rounded-full px-1 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
  aria-label={m.header_account_label({ name, balance: coins })}
  data-testid="header-user"
>
  <span class="hidden max-w-40 truncate font-semibold 2xl:inline" title={name}>{name}</span>
  <span
    class="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-coin-text ps-2 pe-3 font-display font-bold text-coin-text tabular-nums"
    data-testid="header-balance"
  >
    <CoinsIcon class="size-4" aria-hidden="true" />
    {coins}
  </span>
</a>
