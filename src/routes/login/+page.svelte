<script lang="ts">
  import { goto } from "$app/navigation";
  import { Button, Note } from "kampsy-ui";
  import { api } from "../../lib/api";

  let email = $state("");
  let password = $state("");
  let error = $state("");
  let loading = $state(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    error = "";
    loading = true;
    try {
      await api.login({ email, password });
      await goto("/app");
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to sign in.";
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head><title>Sign in | Hrvanta HR</title></svelte:head>

<main
  class="grid min-h-screen bg-kui-light-bg text-kui-light-gray-1000 antialiased lg:grid-cols-[0.75fr_1.25fr] dark:bg-kui-dark-bg dark:text-kui-dark-gray-1000"
>
  <section
    class="flex flex-col justify-between gap-10 bg-kui-light-gray-1000 p-8 text-white md:p-12 dark:bg-kui-dark-gray-100 dark:text-kui-dark-gray-1000"
  >
    <a href="/" class="flex items-center gap-2.5" aria-label="Hrvanta HR home">
      <span
        class="grid size-8 place-items-center rounded-lg bg-white/15 text-[15px] font-bold dark:bg-kui-dark-gray-1000/10"
        aria-hidden="true">H</span
      >
      <span class="text-[17px] font-medium tracking-tight"
        >hrvanta <strong class="font-bold">hr</strong></span
      >
    </a>
    <div class="max-w-[390px]">
      <p class="text-xs font-bold tracking-widest text-white/60 uppercase dark:text-kui-dark-gray-900">
        A clearer working day
      </p>
      <h1 class="mt-4 text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
        Your people work deserves a steady centre.
      </h1>
      <p class="mt-4 text-sm leading-relaxed text-white/70 dark:text-kui-dark-gray-900">
        Secure employee records, practical workflows and compliance signals for teams building
        with intention.
      </p>
    </div>
    <span class="text-xs text-white/50 dark:text-kui-dark-gray-900"
      >Zambia · Workforce operations</span
    >
  </section>
  <section class="grid place-items-center p-6 md:p-10">
    <div class="w-full max-w-[390px]">
      <p class="text-xs font-bold tracking-widest text-kui-light-gray-900 uppercase dark:text-kui-dark-gray-900">
        Welcome back
      </p>
      <h2 class="mt-3 text-3xl font-extrabold tracking-tight text-balance">Sign in to your workspace</h2>
      <p class="mt-2 text-sm text-kui-light-gray-900 dark:text-kui-dark-gray-900">
        Continue where your team left off.
      </p>
      {#if error}
        <div class="mt-5" role="alert">
          <Note type="error">{error}</Note>
        </div>
      {/if}
      <form class="mt-6 flex flex-col gap-4" onsubmit={submit}>
        <div>
          <label
            for="email"
            class="mb-2 inline-block text-sm text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
          >
            Work email
          </label>
          <div
            class="flex h-[40px] items-center overflow-hidden rounded-md border border-kui-light-gray-400 bg-kui-light-bg transition-all hover:border-kui-light-gray-500 focus-within:border-kui-light-gray-700 focus-within:ring focus-within:ring-kui-light-gray-400 dark:border-kui-dark-gray-400 dark:bg-kui-dark-bg dark:hover:border-kui-dark-gray-500 dark:focus-within:border-kui-dark-gray-700 dark:focus-within:ring-kui-dark-gray-400"
          >
            <input
              id="email"
              name="email"
              type="email"
              autocomplete="email"
              placeholder="you@company.com"
              required
              bind:value={email}
              class="h-full w-full bg-transparent px-3 text-sm text-kui-light-gray-1000 outline-hidden placeholder:text-kui-light-gray-500 dark:text-kui-dark-gray-1000 dark:placeholder:text-kui-dark-gray-500"
            />
          </div>
        </div>
        <div>
          <div class="mb-2.5 flex items-center justify-between">
            <label
              for="password"
              class="block text-sm font-medium text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
            >
              Password
            </label>
            <a
              href="/forgot-password"
              class="text-xs font-semibold text-kui-light-green-700 dark:text-kui-dark-green-600"
              >Forgot password?</a
            >
          </div>
          <div
            class="flex h-[40px] items-center overflow-hidden rounded-md border border-kui-light-gray-400 bg-kui-light-bg transition-all hover:border-kui-light-gray-500 focus-within:border-kui-light-gray-700 focus-within:ring focus-within:ring-kui-light-gray-400 dark:border-kui-dark-gray-400 dark:bg-kui-dark-bg dark:hover:border-kui-dark-gray-500 dark:focus-within:border-kui-dark-gray-700 dark:focus-within:ring-kui-dark-gray-400"
          >
            <input
              id="password"
              name="password"
              type="password"
              autocomplete="current-password"
              placeholder="Enter your password"
              required
              bind:value={password}
              class="h-full w-full bg-transparent px-3 text-sm text-kui-light-gray-1000 outline-hidden placeholder:text-kui-light-gray-500 dark:text-kui-dark-gray-1000 dark:placeholder:text-kui-dark-gray-500"
            />
          </div>
        </div>
        <Button
          type="submit"
          variant="default"
          size="large"
          loading={loading}
          disabled={loading}
          class="w-full"
        >
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p class="mt-6 text-center text-sm text-kui-light-gray-900 dark:text-kui-dark-gray-900">
        New to Hrvanta?
        <a
          href="/register"
          class="font-semibold text-kui-light-green-700 dark:text-kui-dark-green-600"
          >Create a workspace</a
        >
      </p>
    </div>
  </section>
</main>
