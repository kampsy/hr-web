<script lang="ts">
  import { onMount } from "svelte";
  import { api, type PayrollPeriod, type PayrollResult } from "../../../../lib/api";
  import { user } from "../../../../lib/stores/auth";

  let { params }: { params: { id: string } } = $props();
  const currency = new Intl.NumberFormat("en-ZM", { style: "currency", currency: "ZMW" });
  const dateFormat = new Intl.DateTimeFormat("en-ZM", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  let period = $state<PayrollPeriod | null>(null);
  let results = $state<PayrollResult[]>([]);
  let loading = $state(true);
  let busyAction = $state("");
  let error = $state("");
  let actionMessage = $state("");

  const canRun = $derived($user?.permissions.includes("payroll.run") ?? false);
  const canApprove = $derived($user?.permissions.includes("payroll.approve") ?? false);
  const canLock = $derived($user?.permissions.includes("payroll.lock") ?? false);
  const exceptions = $derived(results.flatMap((result) => result.exceptions.map((message) => ({ employee: result.employee_name, id: result.id, message }))));

  function money(value: string | number) {
    const amount = Number(value);
    return currency.format(Number.isFinite(amount) ? amount : 0);
  }

  function prettyDate(value: string) {
    const [year, month, day] = value.slice(0, 10).split("-").map(Number);
    return dateFormat.format(new Date(Date.UTC(year, month - 1, day)));
  }

  function titleCase(value: string) {
    return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  async function refresh() {
    const response = await api.payrollPeriod(params.id);
    period = response.period;
    results = response.results ?? [];
  }

  onMount(async () => {
    try {
      await refresh();
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load this payroll period.";
    } finally {
      loading = false;
    }
  });

  async function perform(action: "calculate" | "approve" | "lock") {
    if (!period || busyAction) return;
    busyAction = action;
    error = "";
    actionMessage = "";
    try {
      if (action === "calculate") await api.calculatePayroll(period.id);
      if (action === "approve") await api.approvePayroll(period.id);
      if (action === "lock") await api.lockPayroll(period.id);
      await refresh();
      actionMessage = action === "calculate" ? "Payroll recalculated successfully." : `Payroll ${action === "approve" ? "approved" : "locked"} successfully.`;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : `Unable to ${action} payroll.`;
    } finally {
      busyAction = "";
    }
  }

  function confirmLock() {
    if (window.confirm("Locking payroll is final. Payslips will become visible to employees. Continue?")) {
      void perform("lock");
    }
  }
</script>

<svelte:head><title>{period ? `Payroll ${period.period_start} – ${period.period_end}` : "Payroll period"} | Hrvanta HR</title></svelte:head>

<main class="page-wrap">
  <a class="back-link" href="/app/payroll">← <span>Back to payroll</span></a>
  {#if loading}
    <div class="state-card"><span class="spinner"></span><p>Loading payroll period…</p></div>
  {:else if error && !period}
    <div class="error-banner" role="alert">{error}</div>
  {:else if period}
    <header class="page-header">
      <div><p class="breadcrumb">Payroll / Period details</p><h1>{prettyDate(period.period_start)} – {prettyDate(period.period_end)}</h1><p class="subtitle">{period.employee_count} employees · Created {prettyDate(period.created_at)}</p></div>
      <div class="workflow"><span class={`status ${period.status}`}><i></i>{titleCase(period.status)}</span>
        {#if canRun && (period.status === "draft" || period.status === "calculated")}
          <button class="button secondary" disabled={!!busyAction} onclick={() => perform("calculate")}>{busyAction === "calculate" ? "Calculating…" : period.status === "calculated" ? "Recalculate" : "Calculate payroll"}</button>
        {/if}
        {#if canApprove && period.status === "calculated" && period.exception_count === 0}
          <button class="button primary" disabled={!!busyAction} onclick={() => perform("approve")}>{busyAction === "approve" ? "Approving…" : "Approve payroll"}</button>
        {/if}
        {#if canLock && period.status === "approved"}
          <button class="button primary" disabled={!!busyAction} onclick={confirmLock}>{busyAction === "lock" ? "Locking…" : "Lock payroll"}</button>
        {/if}
      </div>
    </header>

    {#if error}<div class="error-banner" role="alert">{error}</div>{/if}
    {#if actionMessage}<div class="success-banner" role="status">{actionMessage}</div>{/if}

    {#if period.exception_count > 0}
      <section class="exception-summary" aria-live="polite"><span class="exception-icon">!</span><div><strong>{period.exception_count} {period.exception_count === 1 ? "exception" : "exceptions"} require attention</strong><p>Resolve the employee or contract data issues below, then recalculate. Approval remains blocked until all exceptions are cleared.</p></div></section>
    {/if}

    <section class="totals" aria-label="Payroll totals">
      <article><span>Gross pay</span><strong>{money(period.total_gross)}</strong><small>Total employee earnings before deductions</small></article>
      <article><span>Employee deductions</span><strong>{money(period.total_employee_deductions)}</strong><small>Withheld from employee earnings</small></article>
      <article class="net"><span>Employee net pay</span><strong>{money(period.total_net_pay)}</strong><small>Amount payable to employees</small></article>
      <article class="employer"><span>Employer cost</span><strong>{money(period.total_employer_cost)}</strong><small>Employer contributions and costs</small></article>
    </section>

    <section class="results-card">
      <div class="section-heading"><div><p class="eyebrow">Payroll register</p><h2>Employee results</h2></div><span>{results.length} results</span></div>
      {#if results.length === 0}
        <div class="state-card compact"><p>No payroll results yet. Calculate this period to generate employee results.</p></div>
      {:else}
        <div class="result-head"><span>Employee</span><span>Gross pay</span><span>Employee deductions</span><span>Net pay</span><span>Employer cost</span></div>
        {#each results as result (result.id)}
          <article class="result-row">
            <div class="employee"><strong>{result.employee_name}</strong><small>{result.employee_number} · {titleCase(result.contract_type)}</small></div>
            <span class="result-label">Gross pay</span><span class="amount">{money(result.gross_pay)}</span>
            <span class="result-label">Employee deductions</span><span class="amount">{money(result.employee_deductions)}</span>
            <span class="result-label">Net pay</span><span class="amount net-amount">{money(result.net_pay)}</span>
            <span class="result-label">Employer cost</span><span class="amount employer-amount">{money(result.employer_cost)}</span>
            <details class="line-details"><summary>View breakdown</summary>
              {#if result.exceptions.length}<div class="inline-exceptions">{#each result.exceptions as exception, index (`${result.id}-${index}`)}<p>{exception}</p>{/each}</div>{/if}
              <div class="line-columns">
                <div><h3>Earnings</h3>{#each result.earnings as line (`earning-${result.id}-${line.code}`)}<p><span>{line.label}</span><b>{money(line.amount)}</b></p>{:else}<p class="muted">No earnings details.</p>{/each}</div>
                <div><h3>Employee deductions</h3>{#each result.deductions as line (`deduction-${result.id}-${line.code}`)}<p><span>{line.label}</span><b>{money(line.amount)}</b></p>{:else}<p class="muted">No deductions.</p>{/each}</div>
                <div><h3>Employer costs</h3>{#each result.employer_cost_lines as line (`employer-${result.id}-${line.code}`)}<p><span>{line.label}</span><b>{money(line.amount)}</b></p>{:else}<p class="muted">No employer costs.</p>{/each}</div>
              </div>
            </details>
            {#if result.exceptions.length}<div class="row-exceptions">{#each result.exceptions as exception, index (`${result.id}-exception-${index}`)}<p><span aria-hidden="true">!</span>{exception}</p>{/each}</div>{/if}
          </article>
        {/each}
      {/if}
    </section>
  {/if}
</main>

<style>
  .page-wrap { max-width: 1320px; margin: auto; padding: 40px clamp(22px, 5vw, 68px) 80px; }
  .back-link { display: inline-flex; gap: 8px; color: #789087; font-size: 10px; text-decoration: none; }.back-link:hover { color: #1c3235; }
  .page-header { display: flex; align-items: end; justify-content: space-between; gap: 20px; margin-top: 25px; }.breadcrumb { margin: 0 0 17px; color: #96a19c; font-size: 10px; }.page-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(30px, 3.8vw, 46px); font-weight: 400; letter-spacing: -.06em; }.subtitle { margin: 9px 0 0; color: #84908c; font-size: 12px; }
  .workflow { display: flex; flex-wrap: wrap; align-items: center; justify-content: end; gap: 8px; }.status { display: inline-flex; align-items: center; gap: 7px; border-radius: 30px; background: #edf0eb; padding: 8px 11px; color: #788780; font-size: 10px; text-transform: capitalize; }.status i { width: 7px; height: 7px; border-radius: 50%; background: #b9c2bd; }.status.calculated { background: #e5f0df; color: #65866e; }.status.calculated i, .status.locked i { background: #6f9a79; }.status.approved { background: #e9edf7; color: #677ba3; }.status.approved i { background: #8194bd; }.status.locked { background: #e5f0df; color: #52765d; }
  .button { border: 1px solid transparent; border-radius: 5px; padding: 10px 13px; font: inherit; font-size: 10px; font-weight: 600; cursor: pointer; }.button:disabled { opacity: .55; cursor: wait; }.button.primary { background: #1c3235; color: #f1f5e9; }.button.secondary { border-color: #dfe6dc; background: #fff; color: #405450; }
  .error-banner, .success-banner { margin-top: 18px; border-radius: 5px; padding: 11px 14px; font-size: 11px; }.error-banner { background: #f8e6e1; color: #a2544c; }.success-banner { background: #e5f0df; color: #52765d; }
  .exception-summary { display: flex; gap: 12px; margin-top: 22px; border: 1px solid #e9d0c9; border-radius: 7px; background: #fcf4f1; padding: 15px; color: #9d594e; }.exception-icon { display: grid; width: 21px; height: 21px; flex: 0 0 21px; place-items: center; border-radius: 50%; background: #f3ded8; font-size: 11px; font-weight: 700; }.exception-summary strong { font-size: 11px; }.exception-summary p { margin: 5px 0 0; color: #a56e64; font-size: 10px; line-height: 1.5; }
  .totals { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 26px; }.totals article { min-width: 0; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; padding: 17px; }.totals article > span, .totals small { display: block; color: #899790; font-size: 9px; }.totals strong { display: block; margin: 10px 0 5px; color: #405450; font-family: Georgia, serif; font-size: clamp(18px, 2vw, 25px); font-weight: 400; letter-spacing: -.03em; white-space: nowrap; }.totals .net { border-color: #d7e4d2; background: #f9fbf7; }.totals .net strong { color: #50745c; }.totals .employer strong { color: #788780; }.totals small { line-height: 1.4; }
  .results-card { overflow: hidden; margin-top: 27px; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; }.section-heading { display: flex; align-items: center; justify-content: space-between; padding: 20px 22px; }.eyebrow { margin: 0 0 5px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }.section-heading h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 23px; font-weight: 400; }.section-heading > span { color: #9aa49f; font-size: 10px; }
  .result-head, .result-row { display: grid; grid-template-columns: minmax(160px, 1.35fr) .9fr 1fr .9fr .95fr; align-items: center; gap: 12px; }.result-head { border-top: 1px solid #edf0eb; border-bottom: 1px solid #edf0eb; background: #fbfcfa; padding: 11px 18px; color: #9aa49f; font-size: 8px; font-weight: 700; text-transform: uppercase; }.result-row { padding: 15px 18px; border-bottom: 1px solid #edf0eb; color: #52645d; font-size: 10px; }.result-row:last-child { border-bottom: 0; }.employee strong, .employee small { display: block; }.employee strong { color: #405450; font-size: 10px; }.employee small { margin-top: 5px; color: #9aa49f; font-size: 8px; }.amount { font-variant-numeric: tabular-nums; white-space: nowrap; }.net-amount { color: #405450; font-weight: 700; }.employer-amount { color: #788780; }.result-label { display: none; }
  .line-details { grid-column: 1 / -1; border-top: 1px solid #f0f2ee; padding-top: 11px; }.line-details summary { width: fit-content; color: #668373; font-size: 9px; cursor: pointer; }.line-columns { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 13px; }.line-columns > div { border: 1px solid #edf0eb; border-radius: 6px; padding: 12px; }.line-columns h3 { margin: 0 0 8px; color: #658273; font-size: 9px; font-weight: 700; }.line-columns p { display: flex; justify-content: space-between; gap: 10px; margin: 0; border-top: 1px solid #f0f2ee; padding: 7px 0; color: #788780; font-size: 9px; }.line-columns b { color: #465753; font-weight: 600; white-space: nowrap; }.line-columns .muted { color: #a1aaa5; }.inline-exceptions { margin-top: 12px; border-radius: 5px; background: #fcf4f1; padding: 8px 10px; color: #9d594e; }.inline-exceptions p, .row-exceptions p { margin: 3px 0; font-size: 9px; }.row-exceptions { grid-column: 1 / -1; border-radius: 5px; background: #fcf4f1; padding: 8px 10px; color: #9d594e; }.row-exceptions p { display: flex; align-items: baseline; gap: 7px; }.row-exceptions span { font-weight: 700; }
  .state-card { display: grid; min-height: 280px; place-items: center; align-content: center; text-align: center; color: #8d9993; font-size: 11px; }.state-card.compact { min-height: 180px; padding: 24px; }.state-card p { margin: 0; }.spinner { width: 20px; height: 20px; margin-bottom: 10px; border: 2px solid #dce7d5; border-top-color: #70937b; border-radius: 50%; animation: spin .8s linear infinite; }@keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 950px) { .page-header { align-items: start; flex-direction: column; }.workflow { justify-content: start; }.totals { grid-template-columns: repeat(2, minmax(0, 1fr)); }.result-head, .result-row { grid-template-columns: minmax(150px, 1.3fr) .9fr 1fr .9fr 1fr; }.result-row > .line-details { grid-column: 1 / -1; } }
  @media (max-width: 650px) { .page-wrap { padding: 28px 16px 55px; }.totals { gap: 8px; }.totals article { padding: 13px; }.totals small { min-height: 25px; }.result-head { display: none; }.result-row { grid-template-columns: 1fr auto; gap: 8px 12px; padding: 14px; }.employee { grid-column: 1 / -1; padding-bottom: 6px; }.result-label { display: block; color: #9aa49f; font-size: 9px; }.amount { text-align: right; }.line-details, .row-exceptions { grid-column: 1 / -1; }.line-columns { grid-template-columns: 1fr; }.workflow { gap: 7px; }.button { padding: 9px; } }
</style>
