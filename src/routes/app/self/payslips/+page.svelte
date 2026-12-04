<script lang="ts">
  import { onMount } from "svelte";
  import { api, type PayslipPeriod } from "../../../../lib/api";

  const dateFormat = new Intl.DateTimeFormat("en-ZM", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  let periods = $state<PayslipPeriod[]>([]);
  let loading = $state(true);
  let error = $state("");

  function prettyDate(value: string) {
    const [year, month, day] = value.slice(0, 10).split("-").map(Number);
    return dateFormat.format(new Date(Date.UTC(year, month - 1, day)));
  }

  onMount(async () => {
    try {
      const response = await api.myPayslips();
      periods = (response.periods ?? []).sort((a, b) => b.period_start.localeCompare(a.period_start));
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load your payslips.";
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head><title>My payslips | Hrvanta HR</title></svelte:head>

<main class="page-wrap">
  <header class="page-header"><div><p class="breadcrumb">Workspace / My record / Payslips</p><h1>Your payslips.</h1><p class="subtitle">A private record of your earnings and take-home pay.</p></div><div class="count"><strong>{periods.length}</strong><span>available</span></div></header>
  {#if error}<div class="error-banner" role="alert">{error}</div>{/if}
  <section class="payslip-list" aria-label="Available payslips">
    <div class="section-heading"><div><p class="eyebrow">Payroll documents</p><h2>Pay periods</h2></div><span>Locked payroll only</span></div>
    {#if loading}
      <div class="empty-state"><span class="spinner"></span><p>Loading your payslips…</p></div>
    {:else if periods.length === 0}
      <div class="empty-state"><span class="empty-icon">▤</span><h3>No payslips available yet</h3><p>Your payslip will appear here after payroll for a period has been locked.</p></div>
    {:else}
      {#each periods as period (period.id)}
        <a class="period-row" href={`/app/self/payslips/${period.id}`}><span class="period-icon">▤</span><span class="period-name"><strong>{prettyDate(period.period_start)} – {prettyDate(period.period_end)}</strong><small>Locked payroll · Payslip available</small></span><span class="view-link">View payslip <b aria-hidden="true">↗</b></span></a>
      {/each}
    {/if}
  </section>
</main>

<style>
  .page-wrap { max-width: 1050px; margin: auto; padding: 45px clamp(22px, 5vw, 68px) 80px; }.page-header { display: flex; align-items: end; justify-content: space-between; gap: 20px; }.breadcrumb { margin: 0 0 20px; color: #96a19c; font-size: 10px; }.page-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 54px); font-weight: 400; letter-spacing: -.06em; }.subtitle { margin: 10px 0 0; color: #84908c; font-size: 13px; }.count { display: flex; align-items: end; gap: 7px; color: #9aa49f; font-size: 10px; }.count strong { color: #5f8975; font-family: Georgia, serif; font-size: 28px; font-weight: 400; }.count span { padding-bottom: 4px; }
  .error-banner { margin: 18px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }.payslip-list { overflow: hidden; margin-top: 42px; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; }.section-heading { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #edf0eb; padding: 20px 22px; }.eyebrow { margin: 0 0 5px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }.section-heading h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 23px; font-weight: 400; }.section-heading > span { color: #9aa49f; font-size: 9px; }
  .period-row { display: flex; align-items: center; gap: 13px; min-height: 76px; border-bottom: 1px solid #edf0eb; padding: 14px 22px; color: #465753; text-decoration: none; }.period-row:last-child { border-bottom: 0; }.period-row:hover { background: #fbfcfa; }.period-icon { display: grid; width: 36px; height: 36px; place-items: center; border-radius: 9px; background: #edf3e8; color: #65866e; font-size: 15px; }.period-name { flex: 1; }.period-name strong, .period-name small { display: block; }.period-name strong { color: #405450; font-size: 11px; font-weight: 600; }.period-name small { margin-top: 5px; color: #9aa49f; font-size: 9px; }.view-link { color: #65866e; font-size: 10px; }.view-link b { padding-left: 7px; font-size: 14px; font-weight: 400; }
  .empty-state { display: grid; min-height: 280px; place-items: center; align-content: center; text-align: center; }.empty-state p { max-width: 360px; margin: 0; color: #99a49e; font-size: 11px; line-height: 1.6; }.empty-state h3 { margin: 10px 0 5px; color: #405450; font-family: Georgia, serif; font-size: 20px; font-weight: 400; }.empty-icon { color: #9bb78a; font-size: 25px; }.spinner { width: 20px; height: 20px; margin-bottom: 10px; border: 2px solid #dce7d5; border-top-color: #70937b; border-radius: 50%; animation: spin .8s linear infinite; }@keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 600px) { .page-wrap { padding: 30px 16px 55px; }.page-header { align-items: start; }.count { display: none; }.payslip-list { margin-top: 30px; }.section-heading { padding: 16px; }.period-row { padding: 14px 16px; }.view-link { font-size: 0; }.view-link b { font-size: 16px; } }
</style>
