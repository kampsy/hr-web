<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { api, type StatutoryRule } from "../../../../lib/api";

  let { params } = $props();
  let rule = $state<StatutoryRule | null>(null);
  let loading = $state(true);
  let error = $state("");

  onMount(async () => {
    try { rule = (await api.statutoryRule(params.id)).rule; }
    catch (cause) { error = cause instanceof Error ? cause.message : "Unable to load rule."; }
    finally { loading = false; }
  });
</script>

<svelte:head><title>{rule ? `${rule.kind} rule` : "Statutory rule"} | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <a class="back-link" href="/app/rules">← Back to rules</a>
  {#if loading}
    <div class="loading"><span></span><p>Loading rule...</p></div>
  {:else if error && !rule}
    <div class="error-banner" role="alert">{error}<button onclick={() => goto("/app/rules")}>Return to rules</button></div>
  {:else if rule}
    <header class="profile-header">
      <div><p class="eyebrow">Statutory rule / {rule.kind.replaceAll("_"," ")}</p><h1>{rule.kind.replaceAll("_"," ")}</h1><p>Effective {rule.effective_from}{#if rule.effective_to} → {rule.effective_to}{/if} · {rule.source.slice(0,60)}</p></div>
      {#if rule.source_url}<a class="edit-link" href={rule.source_url} target="_blank" rel="noopener">Source →</a>{/if}
    </header>
    {#if error}<div class="error-banner" role="alert">{error}</div>{/if}
    <div class="grid">
      <section class="panel"><div class="heading"><div><p class="eyebrow">Effective</p><h2>Window</h2></div><span>01</span></div><dl><div><dt>Kind</dt><dd class="capitalize">{rule.kind.replaceAll("_"," ")}</dd></div><div><dt>Effective from</dt><dd>{rule.effective_from}</dd></div><div><dt>Effective to</dt><dd>{rule.effective_to || "Open-ended"}</dd></div><div><dt>Created</dt><dd>{new Intl.DateTimeFormat("en-ZM", { dateStyle: "medium"}).format(new Date(rule.created_at))}</dd></div></dl></section>
      <section class="panel"><div class="heading"><div><p class="eyebrow">Provenance</p><h2>Source</h2></div><span>02</span></div><dl><div><dt>Source</dt><dd>{rule.source}</dd></div><div><dt>Source URL</dt><dd>{rule.source_url ? rule.source_url.slice(0,50) : "—"}</dd></div><div><dt>Approved</dt><dd>{rule.approved_by ? "Yes" : "Pending review"}</dd></div></dl></section>
      <section class="panel payload-panel"><div class="heading"><div><p class="eyebrow">Payload</p><h2>Rule data (JSON)</h2></div><span>03</span></div><pre>{JSON.stringify(rule.payload, null, 2)}</pre></section>
    </div>
  {/if}
</div>

<style>
  .page-wrap { max-width: 1050px; margin: auto; padding: 42px clamp(22px, 5vw, 68px) 80px; }
  .back-link { color: #79958a; font-size: 11px; text-decoration: none; }
  .loading { display: flex; align-items: center; gap: 10px; margin-top: 50px; color: #9aa49f; font-size: 12px; }
  .loading span { width: 18px; height: 18px; border: 2px solid #e0e6de; border-top-color: #719587; border-radius: 50%; animation: spin .8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  .error-banner button { margin-left: 12px; border: 0; background: transparent; color: #a2544c; font-size: 11px; font-weight: 700; cursor: pointer; }
  .profile-header { display: flex; align-items: end; justify-content: space-between; margin: 47px 0 37px; }
  .eyebrow { margin: 0 0 8px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .profile-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 54px); font-weight: 400; letter-spacing: -.06em; text-transform: capitalize; }
  .profile-header p:last-child { margin: 8px 0 0; color: #84908c; font-size: 12px; }
  .edit-link { border: 1px solid #dbe1d9; border-radius: 5px; background: #fff; padding: 9px 13px; color: #29413e; font-size: 11px; font-weight: 700; text-decoration: none; }
  .edit-link:hover { border-color: #719587; color: #719587; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; }
  .panel { border: 1px solid #e0e6de; border-radius: 8px; background: #fff; padding: 22px; }
  .heading { display: flex; align-items: start; justify-content: space-between; border-bottom: 1px solid #edf0eb; padding-bottom: 16px; }
  .heading h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 22px; font-weight: 400; }
  .heading > span { color: #a0b695; font-size: 10px; font-weight: 700; }
  dl { margin: 4px 0 0; }
  dl > div { display: flex; align-items: baseline; justify-content: space-between; gap: 15px; border-bottom: 1px solid #f0f2ee; padding: 13px 0; }
  dl > div:last-child { border-bottom: 0; }
  dt { color: #9aa49f; font-size: 10px; }
  dd { max-width: 65%; margin: 0; color: #465753; font-size: 10px; text-align: right; word-break: break-all; }
  .capitalize { text-transform: capitalize; }
  .payload-panel { grid-column: 1 / -1; }
  pre { margin: 16px 0 0; border-radius: 6px; background: #fbfcfa; padding: 16px; color: #405450; font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.6; overflow: auto; white-space: pre-wrap; word-break: break-word; }
  @media (max-width: 800px) { .grid { grid-template-columns: 1fr; } .profile-header { flex-direction: column; align-items: start; gap: 16px; } }
</style>