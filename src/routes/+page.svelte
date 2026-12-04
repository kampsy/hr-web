<script lang="ts">
  import { goto } from "$app/navigation";
  import { Button, ThemeSwitcher } from "kampsy-ui";
  import { Cross, MenuAlt } from "kampsy-ui/icons";
  import { fade, fly } from "svelte/transition";
  import { fadeOnly, rise, stagger } from "#lib/utils/motion.js";
  import { HeroSection, PrinciplesGrid } from "#lib";

  let menuOpen = $state(false);

  function closeMenu() {
    menuOpen = false;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (menuOpen && event.key === "Escape") closeMenu();
  }

  $effect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  });
</script>

<svelte:window onkeydown={handleKeydown} />

<svelte:head>
  <title>Hrvanta HR | Workforce clarity</title>
  <meta name="description" content="A Zambia-first HR compliance workspace." />
</svelte:head>

<main class="landing bg-kui-light-bg text-kui-light-gray-1000 dark:bg-kui-dark-bg dark:text-kui-dark-gray-1000">
  <header class="fixed inset-x-0 top-0 z-50">
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 bg-kui-light-bg/85 backdrop-blur-xl dark:bg-kui-dark-bg/85"
    ></div>
    <div class="relative mx-auto w-full px-4 lg:px-6 xl:max-w-7xl">
      <nav class="flex h-16 items-center justify-between gap-4" aria-label="Primary">
        <a href="/" class="flex shrink-0 items-center gap-2.5" aria-label="Hrvanta HR home">
          <span
            class="grid h-8 w-8 place-items-center rounded-[9px] bg-kui-light-gray-1000 text-[15px] font-bold text-white dark:bg-kui-dark-gray-1000 dark:text-kui-dark-bg"
            aria-hidden="true">H</span
          >
          <span
            class="text-[17px] font-medium tracking-tight text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
            >hrvanta <strong class="font-bold text-kui-light-green-700 dark:text-kui-dark-green-600"
              >hr</strong
            ></span
          >
        </a>
        <div class="hidden items-center gap-5 lg:flex">
          <ThemeSwitcher />
          <a
            href="/login"
            class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-kui-light-gray-100 px-4 py-2 text-[13px] font-medium text-kui-light-gray-1000 transition hover:opacity-80 dark:bg-kui-dark-gray-100 dark:text-kui-dark-gray-1000"
            >Sign in <span aria-hidden="true">↗</span></a
          >
        </div>
        <div class="lg:hidden">
          <Button
            svgOnly
            shape="circle"
            size="small"
            variant="secondary"
            aria-label="Open menu"
            onclick={() => (menuOpen = true)}
          >
            <MenuAlt />
          </Button>
        </div>
      </nav>
    </div>
  </header>

  {#if menuOpen}
    <div
      class="fixed inset-0 z-50 flex flex-col bg-kui-light-bg pb-8 dark:bg-kui-dark-bg"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      transition:fade={fadeOnly()}
    >
      <div class="mx-auto w-full px-4 lg:px-6 xl:max-w-7xl">
        <div class="flex h-16 items-center justify-between gap-4">
          <a
            href="/"
            class="flex items-center gap-2.5"
            aria-label="Hrvanta HR home"
            onclick={closeMenu}
          >
            <span
              class="grid h-8 w-8 place-items-center rounded-[9px] bg-kui-light-gray-1000 text-[15px] font-bold text-white dark:bg-kui-dark-gray-1000 dark:text-kui-dark-bg"
              aria-hidden="true">H</span
            >
            <span
              class="text-[17px] font-medium tracking-tight text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
              >hrvanta <strong
                class="font-bold text-kui-light-green-700 dark:text-kui-dark-green-600">hr</strong
              ></span
            >
          </a>
          <div class="flex items-center gap-2">
            <ThemeSwitcher />
            <Button
              svgOnly
              shape="circle"
              size="small"
              variant="secondary"
              aria-label="Close menu"
              onclick={closeMenu}
            >
              <Cross />
            </Button>
          </div>
        </div>
      </div>

      <nav aria-label="Mobile" class="mx-auto w-full px-6">
        <ul>
          <li
            class="border-b border-kui-light-gray-200 dark:border-kui-dark-gray-400"
            in:fly={rise({ y: 10, delay: stagger(0, 40), duration: 260 })}
          >
            <a
              href="/login"
              onclick={closeMenu}
              class="block py-4 text-xl font-medium text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
            >
              Sign in ↗
            </a>
          </li>
          <li
            class="border-b border-kui-light-gray-200 dark:border-kui-dark-gray-400"
            in:fly={rise({ y: 10, delay: stagger(1, 40), duration: 260 })}
          >
            <a
              href="/register"
              onclick={closeMenu}
              class="block py-4 text-xl font-medium text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
            >
              Create your workspace →
            </a>
          </li>
        </ul>
      </nav>

      <div class="mx-auto mt-auto w-full px-6">
        <div class="flex flex-col gap-2">
          <div in:fly={rise({ y: 10, delay: stagger(2, 40) + 60, duration: 260 })}>
            <Button
              variant="default"
              size="medium"
              class="w-full"
              onclick={() => ((menuOpen = false), goto("/register"))}
            >
              Create your workspace
            </Button>
          </div>
          <div in:fly={rise({ y: 10, delay: stagger(2, 40) + 120, duration: 260 })}>
            <Button
              variant="secondary"
              size="medium"
              class="w-full"
              onclick={() => ((menuOpen = false), goto("/login"))}
            >
              Sign in
            </Button>
          </div>
        </div>
      </div>
    </div>
  {/if}

  <div class="pt-16">

  <HeroSection />

  <PrinciplesGrid />
  </div>
</main>

<style>
  .landing { min-height: 100vh; overflow: hidden; }
</style>
