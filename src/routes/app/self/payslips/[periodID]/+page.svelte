<script lang="ts">
  import { onMount } from "svelte";
  import { api, type EmployeePayslip, type PayslipPeriod } from "../../../../../lib/api";

  let { params }: { params: { periodID: string } } = $props();
  const currency = new Intl.NumberFormat("en-ZM", { style: "currency", currency: "ZMW" });
  const dateFormat = new Intl.DateTimeFormat("en-ZM", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  let period = $state<PayslipPeriod | null>(null);
  let payslip = $state<EmployeePayslip | null>(null);
  let loading = $state(true);
  let error = $state("");

  function money(value: string | number) {
    const amount = Number(value);
    return currency.format(Number.isFinite(amount) ? amount : 0);
  }

  function prettyDate(value: string) {
    const [year, month, day] = value.slice(0, 10).split("-").map(Number);
    return dateFormat.format(new Date(Date.UTC(year, month - 1, day)));
  }

  onMount(async () => {
    try {
      const response = await api.myPayslip(params.periodID);
      period = response.period;
      payslip = response.payslip;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load this payslip.";
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head><title>{period ? `Payslip ${period.period_start}` : "Payslip"} | Hrvanta HR</title></svelte:head>

<main class="page-wrap">
  <a class="back-link" href="/app/self/payslips">← <span>Back to my payslips</span></a>
  {#if loading}
    <div class="state-card"><span class="spinner"></span><p>Loading your payslip…</p></div>
  {:else if error || !period || !payslip}
    <div class="error-banner" role="alert">{error || "This payslip could not be found."}</div>
  {:else}
    <header class="page-header"><div><p class="breadcrumb">My record / Payslips</p><h1>Your pay statement.</h1><p class="subtitle">{prettyDate(period.period_start)} – {prettyDate(period.period_end)}</p></div><span class="locked"><i></i>Locked payroll</span></header>

    <section class="statement">
      <div class="statement-head"><div><p class="eyebrow">Hrvanta HR · Employee statement</p><h2>{payslip.employee_name}</h2><p>{payslip.employee_number} · {payslip.contract_type.replaceAll("_", " ")}</p></div><span class="period-label">Pay period<strong>{prettyDate(period.period_start)} – {prettyDate(period.period_end)}</strong></span></div>
      <div class="summary"><div><span>Gross earnings</span><strong>{money(payslip.gross_pay)}</strong></div><div><span>Employee deductions</span><strong>{money(payslip.employee_deductions)}</strong></div><div class="net"><span>Net pay</span><strong>{money(payslip.net_pay)}</strong></div></div>
      <div class="breakdown">
        <section><div class="breakdown-heading"><h3>Earnings</h3><span>{money(payslip.gross_pay)}</span></div>
          {#each payslip.earnings as line (`earning-${line.code}`)}<div class="line"><span>{line.label}</span><b>{money(line.amount)}</b></div>{:else}<p class="empty-line">No earnings details available.</p>{/each}
        </section>
        <section><div class="breakdown-heading"><h3>Deductions</h3><span>{money(payslip.employee_deductions)}</span></div>
          {#each payslip.deductions as line (`deduction-${line.code}`)}<div class="line"><span>{line.label}</span><b>{money(line.amount)}</b></div>{:else}<p class="empty-line">No deduction details available.</p>{/each}
        </section>
      </div>
      <div class="take-home"><span>Take-home pay</span><strong>{money(payslip.net_pay)}</strong></div>
      <p class="privacy-note">This statement shows your earnings, employee deductions and net pay. It does not include employer-only contributions.</p>
    </section>
  {/if}
</main>

<style>
  .page-wrap { max-width: 1000px; margin: auto; padding: 40px clamp(22px, 5vw, 68px) 80px; }.back-link { display: inline-flex; gap: 8px; color: #789087; font-size: 10px; text-decoration: none; }.back-link:hover { color: #1c3235; }.page-header { display: flex; align-items: end; justify-content: space-between; gap: 20px; margin: 28px 0 24px; }.breadcrumb { margin: 0 0 16px; color: #96a19c; font-size: 10px; }.page-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(36px, 4vw, 50px); font-weight: 400; letter-spacing: -.06em; }.subtitle { margin: 9px 0 0; color: #84908c; font-size: 12px; }.locked { display: inline-flex; align-items: center; gap: 7px; border-radius: 30px; background: #e5f0df; padding: 8px 11px; color: #5d8066; font-size: 9px; }.locked i { width: 7px; height: 7px; border-radius: 50%; background: #6f9a79; }
  .statement { overflow: hidden; border: 1px solid #dfe6dc; border-radius: 9px; background: #fff; box-shadow: 0 12px 35px #253c3010; }.statement-head { display: flex; align-items: start; justify-content: space-between; gap: 20px; padding: 27px; }.eyebrow { margin: 0 0 9px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }.statement-head h2 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: 28px; font-weight: 400; }.statement-head p:last-child { margin: 7px 0 0; color: #899790; font-size: 10px; text-transform: capitalize; }.period-label { color: #9aa49f; font-size: 9px; text-align: right; }.period-label strong { display: block; margin-top: 7px; color: #52645d; font-size: 10px; font-weight: 600; }
  .summary { display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid #edf0eb; border-bottom: 1px solid #edf0eb; background: #fbfcfa; }.summary > div { padding: 18px 24px; border-right: 1px solid #edf0eb; }.summary > div:last-child { border-right: 0; }.summary span { display: block; color: #899790; font-size: 9px; }.summary strong { display: block; margin-top: 8px; color: #52645d; font-family: Georgia, serif; font-size: 22px; font-weight: 400; }.summary .net { background: #f7faf4; }.summary .net strong { color: #50745c; }
  .breakdown { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 25px 27px 20px; }.breakdown section { min-width: 0; }.breakdown-heading { display: flex; align-items: baseline; justify-content: space-between; border-bottom: 1px solid #e9eee7; padding-bottom: 11px; }.breakdown-heading h3 { margin: 0; color: #405450; font-family: Georgia, serif; font-size: 18px; font-weight: 400; }.breakdown-heading > span { color: #52645d; font-size: 10px; font-weight: 600; }.line { display: flex; justify-content: space-between; gap: 14px; border-bottom: 1px solid #f0f2ee; padding: 12px 0; color: #788780; font-size: 10px; }.line b { color: #465753; font-weight: 600; white-space: nowrap; }.empty-line { color: #a1aaa5; font-size: 10px; }.take-home { display: flex; align-items: center; justify-content: space-between; margin: 0 27px; border-top: 1px solid #e9eee7; padding: 18px 0; color: #50745c; font-size: 11px; font-weight: 600; }.take-home strong { font-family: Georgia, serif; font-size: 24px; font-weight: 400; }.privacy-note { margin: 0; border-top: 1px solid #edf0eb; background: #fbfcfa; padding: 13px 27px; color: #99a49e; font-size: 9px; line-height: 1.5; }
  .error-banner { margin-top: 20px; border-radius: 5px; background: #f8e6e1; padding: 12px 14px; color: #a2544c; font-size: 11px; }.state-card { display: grid; min-height: 300px; place-items: center; align-content: center; text-align: center; color: #8d9993; font-size: 11px; }.state-card p { margin: 0; }.spinner { width: 20px; height: 20px; margin-bottom: 10px; border: 2px solid #dce7d5; border-top-color: #70937b; border-radius: 50%; animation: spin .8s linear infinite; }@keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 650px) { .page-wrap { padding: 28px 16px 55px; }.page-header { align-items: start; flex-direction: column; }.statement-head { flex-direction: column; padding: 20px; }.period-label { text-align: left; }.summary { grid-template-columns: 1fr; }.summary > div { border-right: 0; border-bottom: 1px solid #edf0eb; padding: 14px 20px; }.summary > div:last-child { border-bottom: 0; }.summary strong { font-size: 20px; }.breakdown { grid-template-columns: 1fr; gap: 18px; padding: 20px; }.take-home { margin: 0 20px; }.privacy-note { padding: 13px 20px; } }
</style>
