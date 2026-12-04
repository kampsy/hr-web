<script lang="ts">
  import { onMount } from "svelte";
  import { api, type PayrollPeriod } from "../../../lib/api";
  import { user } from "../../../lib/stores/auth";

  const currency = new Intl.NumberFormat("en-ZM", { style: "currency", currency: "ZMW" });
  const dateFormat = new Intl.DateTimeFormat("en-ZM", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const canRun = $derived($user?.permissions.includes("payroll.run") ?? false);

  let periods = $state<PayrollPeriod[]>([]);
  let loading = $state(true);
  let saving = $state(false);
  let error = $state("");
  let month = $state(currentMonth());

  function currentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }

  function money(value: string | number) {
    const amount = Number(value);
    return currency.format(Number.isFinite(amount) ? amount : 0);
  }

  function prettyDate(value: string) {
    const [year, monthValue, day] = value.slice(0, 10).split("-").map(Number);
    return dateFormat.format(new Date(Date.UTC(year, monthValue - 1, day)));
  }

  function titleCase(value: string) {
    return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  async function loadPeriods() {
    try {
      periods = (await api.payrollPeriods()).periods ?? [];
      periods = [...periods].sort((a, b) => b.period_start.localeCompare(a.period_start));
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load payroll periods.";
    } finally {
      loading = false;
    }
  }

  onMount(loadPeriods);

  async function createPeriod(event: SubmitEvent) {
    event.preventDefault();
    if (!canRun || !month) return;
    const [year, monthNumber] = month.split("-").map(Number);
    const period_start = `${year}-${String(monthNumber).padStart(2, "0")}-01`;
    const lastDay = new Date(year, monthNumber, 0).getDate();
    const period_end = `${year}-${String(monthNumber).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

    saving = true;
    error = "";
    try {
      const { period } = await api.createPayrollPeriod({ period_start, period_end });
      periods = [period, ...periods.filter((item) => item.id !== period.id)].sort((a, b) => b.period_start.localeCompare(a.period_start));
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to create this payroll period.";
    } finally {
      saving = false;
    }
  }
</script>

<svelte:head><title>Payroll | Hrvanta HR</title></svelte:head>

<main class="page-wrap">
  <header class="page-header">
    <div>
      <p class="breadcrumb">Workspace / Payroll</p>
      <h1>Payroll, with clarity.</h1>
      <p class="subtitle">Prepare, review and close monthly payroll for your organisation.</p>
    </div>
    {#if canRun}
      <form class="create-form" onsubmit={createPeriod}>
        <label for="payroll-month">New monthly period</label>
        <div class="create-controls"><input id="payroll-month" type="month" bind:value={month} required /><button type="submit" disabled={saving || !month}>{saving ? "Creating…" : "Create period"}</button></div>
      </form>
    {/if}
  </header>

  <aside class="notice"><span aria-hidden="true">!</span><p><strong>Resolve exceptions before approval.</strong> Partial-period employment and gratuity exceptions block payroll approval until the underlying employee or contract details are fixed and payroll is recalculated.</p></aside>

  {#if error}<div class="error-banner" role="alert">{error}</div>{/if}

  <section class="period-card" aria-label="Payroll periods">
    <div class="section-heading"><div><p class="eyebrow">Payroll register</p><h2>Periods</h2></div><span>{periods.length} {periods.length === 1 ? "period" : "periods"}</span></div>
    <div class="period-head"><span>Pay period</span><span>Employees</span><span>Status</span><span>Gross pay</span><span>Employee net pay</span><span>Employer cost</span><span></span></div>
    {#if loading}
      <div class="empty-state"><span class="spinner"></span><p>Loading payroll periods…</p></div>
    {:else if periods.length === 0}
      <div class="empty-state"><span class="empty-icon">▤</span><h3>No payroll periods yet</h3><p>{canRun ? "Create a monthly period to begin preparing payroll." : "Payroll periods will appear here once they are created."}</p></div>
    {:else}
      {#each periods as period (period.id)}
        <a class="period-row" href={`/app/payroll/${period.id}`}>
          <span class="period-name"><strong>{prettyDate(period.period_start)} – {prettyDate(period.period_end)}</strong><small>{period.exception_count ? `${period.exception_count} ${period.exception_count === 1 ? "exception" : "exceptions"}` : `${period.employee_count} employees`}</small></span>
          <span class="mobile-label">Employees</span><span class="employee-count">{period.employee_count}</span>
          <span class="status"><i class={`dot ${period.status}`}></i>{titleCase(period.status)}</span>
          <span class="mobile-label">Gross pay</span><span class="amount">{money(period.total_gross)}</span>
          <span class="mobile-label">Employee net pay</span><span class="amount net">{money(period.total_net_pay)}</span>
          <span class="mobile-label">Employer cost</span><span class="amount employer">{money(period.total_employer_cost)}</span>
          <span class="row-arrow" aria-hidden="true">↗</span>
        </a>
      {/each}
    {/if}
  </section>
</main>

<style>
  .page-wrap { max-width: 1320px; margin: auto; padding: 45px clamp(22px, 5vw, 68px) 80px; }
  .page-header { display: flex; align-items: end; justify-content: space-between; gap: 28px; }
  .breadcrumb { margin: 0 0 20px; color: #96a19c; font-size: 10px; }
  .page-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 54px); font-weight: 400; letter-spacing: -.06em; }
  .subtitle { margin: 10px 0 0; color: #84908c; font-size: 13px; }
  .create-form { min-width: 270px; padding: 14px; border: 1px solid #dfe6dc; border-radius: 8px; background: #fff; }
  .create-form label { display: block; margin: 0 0 8px; color: #718078; font-size: 9px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
  .create-controls { display: flex; gap: 8px; }
  .create-controls input { min-width: 0; flex: 1; border: 1px solid #e0e6de; border-radius: 5px; padding: 9px; color: #405450; font: inherit; font-size: 11px; }
  button { border: 0; border-radius: 5px; background: #1c3235; padding: 0 12px; color: #f1f5e9; font: inherit; font-size: 10px; font-weight: 600; cursor: pointer; }
  button:disabled { opacity: .55; cursor: wait; }
  .notice { display: flex; align-items: start; gap: 12px; margin-top: 28px; border: 1px solid #eadfbc; border-radius: 7px; background: #fbf8ef; padding: 13px 15px; color: #85754b; }
  .notice > span { display: grid; width: 19px; height: 19px; flex: 0 0 19px; place-items: center; border-radius: 50%; background: #f0e3bb; color: #8b7441; font-size: 11px; font-weight: 700; }
  .notice p { margin: 0; font-size: 10px; line-height: 1.6; }.notice strong { color: #655731; }
  .error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  .period-card { overflow: hidden; margin-top: 26px; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; }
  .section-heading { display: flex; align-items: center; justify-content: space-between; padding: 20px 22px; }
  .section-heading .eyebrow { margin: 0 0 5px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .section-heading h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 23px; font-weight: 400; }
  .section-heading > span { color: #9aa49f; font-size: 10px; }
  .period-head, .period-row { display: grid; grid-template-columns: minmax(190px, 1.4fr) .55fr .8fr 1fr 1.1fr 1.1fr 20px; align-items: center; gap: 12px; }
  .period-head { border-top: 1px solid #edf0eb; border-bottom: 1px solid #edf0eb; background: #fbfcfa; padding: 11px 20px; color: #9aa49f; font-size: 8px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; }
  .period-row { min-height: 67px; border-bottom: 1px solid #edf0eb; padding: 12px 20px; color: #465753; font-size: 10px; text-decoration: none; transition: background .15s ease; }
  .period-row:last-child { border-bottom: 0; }.period-row:hover { background: #fbfcfa; }
  .period-name strong, .period-name small { display: block; }.period-name strong { color: #405450; font-size: 11px; font-weight: 600; }.period-name small { margin-top: 5px; color: #9aa49f; font-size: 9px; }
  .employee-count { color: #788780; }.status { display: flex; align-items: center; gap: 6px; color: #718078; text-transform: capitalize; }.dot { width: 7px; height: 7px; border-radius: 50%; background: #b9c2bd; }.dot.calculated { background: #76a385; }.dot.approved { background: #8a9ac0; }.dot.locked { background: #5f8975; }.amount { color: #52645d; font-variant-numeric: tabular-nums; }.net { color: #405450; font-weight: 700; }.employer { color: #788780; }.row-arrow { color: #9caf9e; font-size: 15px; text-align: right; }.mobile-label { display: none; }
  .empty-state { display: grid; min-height: 260px; place-items: center; align-content: center; text-align: center; }.empty-state p { margin: 0; color: #99a49e; font-size: 11px; }.empty-state h3 { margin: 10px 0 5px; color: #405450; font-family: Georgia, serif; font-size: 20px; font-weight: 400; }.empty-icon { color: #9bb78a; font-size: 25px; }.spinner { width: 20px; height: 20px; margin-bottom: 10px; border: 2px solid #dce7d5; border-top-color: #70937b; border-radius: 50%; animation: spin .8s linear infinite; }@keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 1000px) { .period-head, .period-row { grid-template-columns: minmax(150px, 1.2fr) .5fr .8fr 1fr 1fr 1.1fr 18px; gap: 8px; padding-right: 14px; padding-left: 14px; } }
  @media (max-width: 700px) { .page-wrap { padding: 30px 16px 55px; }.page-header { display: block; }.create-form { margin-top: 20px; }.period-card { margin-top: 20px; }.period-head { display: none; }.period-row { position: relative; grid-template-columns: 1fr auto; gap: 9px 12px; padding: 15px; }.period-name { grid-column: 1 / -1; padding-right: 25px; }.mobile-label { display: block; color: #9aa49f; font-size: 9px; }.status { grid-column: 1 / -1; justify-self: start; }.amount, .employee-count { text-align: right; }.row-arrow { position: absolute; top: 13px; right: 15px; } }
</style>
