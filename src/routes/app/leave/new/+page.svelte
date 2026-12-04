<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { api, type Employee } from "../../../../lib/api";
  import { can } from "../../../../lib/stores/auth";

  const KINDS = ["annual","sick","family_responsibility","maternity","paternity","mothers_day","forced"];
  const HELP: Record<string, string> = {
    annual: "Annual — 24 days/year (2/month) per Employment Code §36. Pro-rata part-time.",
    sick: "Sick — 26 working days full +26 half (short-term) or 3 mo full +3 mo half (long-term) §38. Medical cert required.",
    family_responsibility: "Family — nursing sick dependant ≤7d (§40(1), 6 mo service + cert) or care 3d (§40(2)). Not cumulative.",
    maternity: "Maternity — 14 weeks (98d) §41, +4w multiple, + premature/stillbirth extensions. Full pay if 24 mo preceding.",
    paternity: "Paternity — 5 continuous days within 7 days of birth §46, requires 12 mo preceding + birth record.",
    mothers_day: "Mother’s day — 1 day/month (12/year) §47, female only, no cert.",
    forced: "Forced — basic pay during forced leave §48, minister-prescribed circumstances."
  };

  let employees = $state<Employee[]>([]);
  let employee_id = $state("");
  let kind = $state("annual");
  let subtype = $state("nursing_7");
  let from_date = $state(new Date().toISOString().slice(0,10));
  let to_date = $state(new Date().toISOString().slice(0,10));
  let reason = $state("");
  let error = $state("");
  let saving = $state(false);

  onMount(async () => {
    try { employees = (await api.employees()).employees ?? []; if (employees[0]) employee_id = employees[0].id; } catch {}
  });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    saving = true; error = "";
    try {
      await api.createLeaveRequest({ employee_id, kind, subtype: kind==="family_responsibility" ? subtype : undefined, from_date, to_date, reason: reason || undefined });
      await goto("/app/leave");
    } catch (cause) { error = cause instanceof Error ? cause.message : "Unable to request leave."; }
    finally { saving = false; }
  }
</script>

<svelte:head><title>Request leave | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <a class="back-link" href="/app/leave">← Back to leave</a>
  {#if !can("leave.create")}
    <div class="denied"><h1>You can't request leave.</h1><p>Your role lacks leave.create.</p></div>
  {:else}
    <div class="form-intro"><p class="eyebrow">Leave / New</p><h1>Request leave.</h1><p>Zambian entitlements per Employment Code Act 2019 — annual 2d/month, sick 26d/3mo, maternity 14w, and more.</p></div>
    <form onsubmit={submit}>
      {#if error}<div class="form-error" role="alert">{error}</div>{/if}
      <section class="form-section">
        <div class="section-label"><span>01</span><div><h2>Request</h2><p>Who and what kind — quotas are checked by law.</p></div></div>
        <div class="fields two">
          <div><label for="emp">Employee</label><select id="emp" bind:value={employee_id} required>{#each employees as e (e.id)}<option value={e.id}>{e.first_name} {e.last_name} · {e.employee_number}</option>{/each}</select></div>
          <div><label for="kind">Kind</label><select id="kind" bind:value={kind}>{#each KINDS as k (k)}<option value={k}>{k.replaceAll("_"," ")}</option>{/each}</select></div>
          {#if kind==="family_responsibility"}<div><label for="sub">Subtype</label><select id="sub" bind:value={subtype}><option value="nursing_7">Nursing sick dependant — 7d</option><option value="care_3">Care/education — 3d</option></select></div>{/if}
          <div class="wide"><p class="help">{HELP[kind]}</p></div>
        </div>
      </section>
      <section class="form-section">
        <div class="section-label"><span>02</span><div><h2>Dates</h2><p>Inclusive — days are counted automatically.</p></div></div>
        <div class="fields two">
          <div><label for="from">From</label><input id="from" type="date" bind:value={from_date} required /></div>
          <div><label for="to">To</label><input id="to" type="date" bind:value={to_date} required /></div>
          <div class="wide"><label for="reason">Reason <small>Optional</small></label><textarea id="reason" bind:value={reason} rows="3" placeholder="Optional context"></textarea></div>
        </div>
      </section>
      <div class="form-actions"><a href="/app/leave">Cancel</a><button disabled={saving}>{saving ? "Saving..." : "Submit request"}</button></div>
    </form>
  {/if}
</div>

<style>
  .page-wrap { max-width: 940px; margin: auto; padding: 42px clamp(22px, 5vw, 68px) 80px; }
  .back-link { color: #79958a; font-size: 11px; text-decoration: none; }
  .form-intro { margin: 45px 0 38px; }
  .eyebrow { margin: 0 0 9px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .form-intro h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(42px, 5vw, 64px); font-weight: 400; letter-spacing: -.065em; }
  .form-intro p:last-child { max-width: 560px; margin: 13px 0 0; color: #84908c; font-size: 13px; line-height: 1.6; }
  form { border: 1px solid #e0e6de; border-radius: 9px; background: #fff; }
  .form-section { display: grid; grid-template-columns: 185px 1fr; gap: 25px; border-bottom: 1px solid #edf0eb; padding: 27px; }
  .section-label { display: flex; gap: 11px; }
  .section-label > span { color: #9bb38c; font-size: 10px; font-weight: 700; }
  .section-label h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 21px; font-weight: 400; }
  .section-label p { margin: 7px 0; color: #9aa49f; font-size: 10px; line-height: 1.4; }
  .fields { display: grid; gap: 0 14px; }
  .fields.two { grid-template-columns: 1fr 1fr; }
  .fields .wide { grid-column: 1 / -1; }
  label { display: block; margin: 0 0 8px; color: #42524f; font-size: 10px; font-weight: 700; }
  label small { color: #9da8a1; font-weight: 400; }
  input, select, textarea { width: 100%; box-sizing: border-box; border: 1px solid #dbe1d9; border-radius: 5px; outline: 0; background: #fff; padding: 12px; color: #29413e; font-size: 12px; }
  textarea { resize: vertical; }
  input:focus, select:focus, textarea:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }
  .fields > div { margin-bottom: 21px; }
  .help { margin: 0; color: #6a7a74; font-size: 11px; line-height: 1.5; background: #fbfcfa; border-radius: 6px; padding: 10px 12px; }
  .form-error { margin: 22px 27px 0; color: #a2544c; font-size: 11px; }
  .form-actions { display: flex; justify-content: flex-end; gap: 18px; padding: 21px 27px; }
  .form-actions a { align-self: center; color: #79958a; font-size: 11px; text-decoration: none; }
  .form-actions button { border: 0; border-radius: 5px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; }
  .form-actions button:disabled { opacity: .6; }
  .denied { display: grid; justify-items: center; margin-top: 60px; padding: 60px 20px; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; color: #9aa49f; text-align: center; }
  @media (max-width: 800px) { .form-section { grid-template-columns: 1fr; } }
</style>