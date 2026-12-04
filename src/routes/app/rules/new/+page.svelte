<script lang="ts">
  import { goto } from "$app/navigation";
  import { api } from "../../../../lib/api";
  import { can } from "../../../../lib/stores/auth";

  const KINDS = ["minimum_wage","paye","napsa","nhima","housing","transport","lunch","pension","gratuity","leave"];

  let kind = $state("paye");
  let effective_from = $state(new Date().toISOString().slice(0,10));
  let effective_to = $state("");
  let source = $state("");
  let source_url = $state("");
  let payloadText = $state('{\n  "bands": [{"up_to": 5100, "rate": 0}, {"up_to": 7100, "rate": 0.20}, {"up_to": 9200, "rate": 0.30}, {"up_to": null, "rate": 0.37}]\n}');
  let error = $state("");
  let saving = $state(false);

  function preset() {
    if (kind === "paye") payloadText = '{\n  "bands": [{"up_to": 5100, "rate": 0}, {"up_to": 7100, "rate": 0.20}, {"up_to": 9200, "rate": 0.30}, {"up_to": null, "rate": 0.37}],\n  "basis": "gross"\n}';
    else if (kind === "napsa") payloadText = '{\n  "employee_rate": 0.05,\n  "employer_rate": 0.05,\n  "basis": "gross",\n  "ceiling": "37236.00",\n  "max_employee": "1861.80"\n}';
    else if (kind === "nhima") payloadText = '{\n  "employee_rate": 0.01,\n  "employer_rate": 0.01,\n  "basis": "basic"\n}';
    else payloadText = '{\n  "notes": "describe the rule payload"\n}';
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    saving = true; error = "";
    try {
      let payload: Record<string, unknown>;
      try { payload = JSON.parse(payloadText); } catch { throw new Error("Payload must be valid JSON"); }
      const created = await api.createStatutoryRule({
        kind, effective_from,
        effective_to: effective_to || undefined,
        payload, source,
        source_url: source_url || undefined
      });
      await goto(`/app/rules/${created.rule.id}`);
    } catch (cause) { error = cause instanceof Error ? cause.message : "Unable to create rule."; }
    finally { saving = false; }
  }
</script>

<svelte:head><title>Add rule | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <a class="back-link" href="/app/rules">← Back to rules</a>
  {#if !can("statutory_rule.create")}
    <div class="denied"><span class="denied-icon">⚖</span><h1>You can't create rules.</h1><p>Your role does not include permission to manage statutory rules.</p><a class="secondary-button" href="/app/rules">Return to rules</a></div>
  {:else}
    <div class="form-intro"><p class="eyebrow">Statutory rule / New</p><h1>Add a rule.</h1><p>Versioned, effective-dated — payroll reads the latest `effective_from &le; as_of`. Attach the official source.</p></div>
    <form onsubmit={submit}>
      {#if error}<div class="form-error" role="alert">{error}</div>{/if}
      <section class="form-section">
        <div class="section-label"><span>01</span><div><h2>Identity</h2><p>Kind and effective window.</p></div></div>
        <div class="fields two">
          <div><label for="kind">Kind</label><select id="kind" bind:value={kind} onchange={preset}>{#each KINDS as k (k)}<option value={k}>{k.replaceAll("_"," ")}</option>{/each}</select></div>
          <div><label for="from">Effective from</label><input id="from" type="date" bind:value={effective_from} required /></div>
          <div><label for="to">Effective to <small>Leave empty for open-ended</small></label><input id="to" type="date" bind:value={effective_to} /></div>
          <div><label for="source">Source</label><input id="source" bind:value={source} placeholder="e.g. PwC Zambia + ZRA PAYE leaflet" required /></div>
          <div class="wide"><label for="surl">Source URL <small>Optional</small></label><input id="surl" bind:value={source_url} placeholder="https://..." /></div>
        </div>
      </section>
      <section class="form-section">
        <div class="section-label"><span>02</span><div><h2>Payload</h2><p>JSON — bands/rates/ceilings. Changes don’t require a deploy.</p></div></div>
        <div class="fields"><div class="wide"><label for="payload">Payload (JSON)</label><textarea id="payload" bind:value={payloadText} rows="12" required></textarea></div></div>
      </section>
      <div class="form-actions"><a href="/app/rules">Cancel</a><button disabled={saving}>{saving ? "Saving..." : "Create rule"}</button></div>
    </form>
  {/if}
</div>

<style>
  .page-wrap { max-width: 940px; margin: auto; padding: 42px clamp(22px, 5vw, 68px) 80px; }
  .back-link { color: #79958a; font-size: 11px; text-decoration: none; }
  .form-intro { margin: 45px 0 38px; }
  .eyebrow { margin: 0 0 9px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .form-intro h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(42px, 5vw, 64px); font-weight: 400; letter-spacing: -.065em; }
  .form-intro p:last-child { max-width: 520px; margin: 13px 0 0; color: #84908c; font-size: 13px; line-height: 1.6; }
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
  textarea { font-family: ui-monospace, monospace; line-height: 1.5; }
  input:focus, select:focus, textarea:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }
  .fields > div { margin-bottom: 21px; }
  .form-error { margin: 22px 27px 0; color: #a2544c; font-size: 11px; }
  .form-actions { display: flex; justify-content: flex-end; gap: 18px; padding: 21px 27px; }
  .form-actions a { align-self: center; color: #79958a; font-size: 11px; text-decoration: none; }
  .form-actions button { border: 0; border-radius: 5px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; }
  .form-actions button:disabled { opacity: .6; }
  .denied { display: grid; justify-items: center; margin-top: 40px; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; padding: 50px 20px; color: #9aa49f; text-align: center; }
  .denied-icon { color: #c4d3bd; font-size: 34px; }
  .denied h1 { margin: 14px 0 4px; color: #405450; font-family: Georgia, serif; font-size: 22px; font-weight: 400; }
  .denied p { margin: 0 0 18px; font-size: 12px; }
  .secondary-button { border: 0; border-radius: 6px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; text-decoration: none; }
  @media (max-width: 800px) { .form-section { grid-template-columns: 1fr; } }
</style>