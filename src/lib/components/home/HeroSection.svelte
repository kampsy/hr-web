<script lang="ts">
  import { ArrowCircleUp, ArrowRight, Check } from "kampsy-ui/icons";
</script>

<section class="mx-auto w-full px-4 pt-16 pb-8 sm:pt-24 lg:px-6 xl:max-w-7xl" aria-label="Introduction">
  <div class="grid gap-16 lg:grid-cols-2 lg:gap-20">
    <div>
      <p class="text-sm font-medium text-kui-light-gray-900 dark:text-kui-dark-gray-900">
        The calm centre of your people operations
      </p>
      <h1
        class="mt-4 max-w-xl text-4xl leading-[1.1] font-bold tracking-tight text-balance text-kui-light-gray-1000 sm:text-5xl lg:text-6xl dark:text-kui-dark-gray-1000"
      >
        Make every HR decision with a clear next step.
      </h1>
      <p
        class="mt-6 max-w-xl text-lg leading-relaxed text-kui-light-gray-900 dark:text-kui-dark-gray-900"
      >
        Hrvanta brings employee records, contracts, probation and compliance signals into one
        considered workspace for growing Zambian teams.
      </p>
      <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <a
          href="/register"
          class="inline-flex shrink-0 items-center justify-center gap-x-3 rounded-full bg-kui-light-gray-1000 px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 dark:bg-kui-dark-gray-1000 dark:text-kui-dark-bg"
        >
          Create your workspace
          <ArrowRight />
        </a>
        <a
          href="/login"
          class="inline-flex shrink-0 items-center justify-center gap-x-3 rounded-full bg-kui-light-gray-100 px-5 py-3 text-sm font-medium text-kui-light-gray-1000 transition hover:opacity-80 dark:bg-kui-dark-gray-100 dark:text-kui-dark-gray-1000"
        >
          I already have an account
        </a>
      </div>
      <div
        class="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-kui-light-gray-900 dark:text-kui-dark-gray-900"
      >
        <span class="flex items-center gap-1.5"
          ><span class="grid size-4 shrink-0 place-items-center"><Check /></span> Secure foundations
          first</span
        >
        <span class="flex items-center gap-1.5"
          ><span class="grid size-4 shrink-0 place-items-center"><Check /></span> Payroll-ready by
          design</span
        >
      </div>
    </div>
    <div class="flex items-center">
      <div
        role="img"
        aria-label="Illustration of the HR workspace"
        class="relative flex h-[420px] w-full flex-col gap-2 overflow-hidden rounded-2xl bg-kui-light-gray-100 p-4 dark:bg-kui-dark-gray-100"
      >
        <div class="flex justify-end">
          <div
            class="max-w-[80%] rounded-2xl rounded-br-md bg-kui-light-gray-1000 px-3.5 py-2 dark:bg-kui-dark-gray-1000"
          >
            <p class="text-xs leading-relaxed text-white dark:text-kui-dark-bg">
              Show me contracts expiring in the next 60 days
            </p>
          </div>
        </div>
        <div class="flex justify-start">
          <div
            class="rounded-2xl rounded-bl-md bg-kui-light-bg px-3.5 py-2 dark:bg-kui-dark-bg"
          >
            <p
              class="text-xs leading-relaxed whitespace-nowrap text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
            >
              3 contracts need review before they expire:
            </p>
          </div>
        </div>
        <div
          class="flex items-center gap-3 rounded-xl bg-kui-light-bg p-3 dark:bg-kui-dark-bg"
        >
          <span
            class="grid h-8 w-9 shrink-0 place-items-center rounded text-[8px] font-bold text-white dark:text-kui-dark-bg bg-kui-light-green-600 dark:bg-kui-dark-green-600"
            >XLS</span
          >
          <div class="min-w-0">
            <div
              class="truncate text-[13px] font-medium text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
            >
              Contracts_Expiring.xlsx
            </div>
            <div
              class="mt-0.5 text-[11px] leading-relaxed text-kui-light-gray-900 dark:text-kui-dark-gray-900"
            >
              3 agreements · 24–58 days left
            </div>
          </div>
        </div>
        <div
          class="flex items-center gap-3 rounded-xl bg-kui-light-bg p-3 dark:bg-kui-dark-bg"
        >
          <span
            class="grid h-8 w-9 shrink-0 place-items-center rounded text-[8px] font-bold text-white dark:text-kui-dark-bg bg-kui-light-blue-600 dark:bg-kui-dark-blue-600"
            >DOC</span
          >
          <div class="min-w-0">
            <div
              class="truncate text-[13px] font-medium text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
            >
              Probation_Reviews.docx
            </div>
            <div
              class="mt-0.5 text-[11px] leading-relaxed text-kui-light-gray-900 dark:text-kui-dark-gray-900"
            >
              6 reviews due this month
            </div>
          </div>
        </div>
        <div
          class="flex items-center gap-3 rounded-xl bg-kui-light-bg p-3 dark:bg-kui-dark-bg"
        >
          <span
            class="grid h-8 w-9 shrink-0 place-items-center rounded text-[8px] font-bold text-white dark:text-kui-dark-bg bg-kui-light-amber-600 dark:bg-kui-dark-amber-600"
            >PPT</span
          >
          <div class="min-w-0">
            <div
              class="truncate text-[13px] font-medium text-kui-light-gray-1000 dark:text-kui-dark-gray-1000"
            >
              Workforce_Overview.pptx
            </div>
            <div
              class="mt-0.5 text-[11px] leading-relaxed text-kui-light-gray-900 dark:text-kui-dark-gray-900"
            >
              Headcount and compliance summary
            </div>
          </div>
        </div>
        <div class="mt-auto">
          <div
            class="flex items-center gap-1.5 rounded-full bg-kui-light-bg px-2 py-1.5 text-[11px] dark:bg-kui-dark-bg"
          >
            <span
              class="flex size-6 shrink-0 items-center justify-center rounded-full text-kui-light-gray-900 dark:text-kui-dark-gray-900"
              >+</span
            >
            <div class="relative flex min-w-0 flex-1 items-center overflow-hidden leading-5 whitespace-nowrap">
              <span class="min-w-0 truncate text-kui-light-gray-600 dark:text-kui-dark-gray-600"
                >Ask Hrvanta anything…</span
              >
            </div>
            <span class="flex size-6 shrink-0 items-center justify-center text-kui-light-gray-900 dark:text-kui-dark-gray-900">
              <ArrowCircleUp />
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
