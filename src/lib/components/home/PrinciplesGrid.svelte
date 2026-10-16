<script lang="ts">
  import { principles } from "../../data/home";
</script>

<section
  class="mx-auto w-full px-4 py-16 sm:py-24 lg:px-6 xl:max-w-7xl"
  aria-labelledby="principles-heading"
>
  <div class="mx-auto mb-12 max-w-2xl text-center">
    <h2
      id="principles-heading"
      class="text-3xl font-bold tracking-tight text-kui-light-gray-1000 sm:text-4xl dark:text-kui-dark-gray-1000"
    >
      Clarity across your people operations.
    </h2>
    <p
      class="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-kui-light-gray-900 dark:text-kui-dark-gray-900"
    >
      Employee records, contracts and probation in one considered workspace so every HR decision
      has a clear next step.
    </p>
  </div>
  <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    {#each principles as principle, i (principle.title)}
      <div class="rounded-2xl border border-kui-light-gray-200 p-8 dark:border-kui-dark-gray-400">
        <div class="text-sm font-medium text-kui-light-gray-1000/20 dark:text-kui-dark-gray-1000/20">
          {String(i + 1).padStart(2, "0")}
        </div>
        <h3
          class="mt-3 text-xl font-bold tracking-tight text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
        >
          {principle.title}
        </h3>
        <p class="mt-2 text-sm leading-relaxed text-kui-light-gray-900 dark:text-kui-dark-gray-900">
          {principle.description}
        </p>
      </div>
    {/each}
  </div>
</section>
