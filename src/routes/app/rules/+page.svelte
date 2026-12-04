<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { api, type StatutoryRule } from "../../../lib/api";
  import { can } from "../../../lib/stores/auth";

  const KINDS = ["", "minimum_wage", "paye", "napsa", "nhima", "housing", "transport", "lunch", "pension", "gratuity", "leave"];

  let rules = $state<StatutoryRule[]>([]);
  let kind = $state("");
  let loading = $state(true);
  let error = $state("");

  async function load() {
    loading = true;
    error = "";
    try {
      const res = await api.statutoryRules(kind || undefined);
      rules = res.rules ?? [];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load rules.";
    } finally {
      loading = false;
    }
  }

  onMount(() => void load());
  function onKindChange() { void load(); }
</script>

<svelte:head><title>Statutory rules | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <header class="page-header">
    <div>
      <p class="breadcrumb">Manage / Statutory rules</p>
      <h1>Statutory rules.</h1>
      <p class="subtitle">Versioned, effective-dated rates that payroll will read. Changes here do not require a deploy.</p>
    </div>
    {#if can("statutory_rule.create")}<button class="primary-button" onclick={() => goto("/app/rules/new")}>Add rule <span aria-hidden="true">+</span></button>{/if}
  </header>

  <section class="toolbar">
    <div class="filters">
      <select aria-label="Filter by kind" bind:value={kind} onchange={onKindChange}>
        {#each KINDS as k (k)}<option value={k}>{k ? k.replaceAll("_", " ") : "All kinds"}</option>{/each}
      </select>
    </div>
    <span class="record-count">{rules.length} {rules.length === 1 ? "rule" : "rules"}</span>
  </section>

  {#if error}<div class="error-banner" role="alert">{error}</div>{/if}

  <section class="table-card">
    <div class="table-header"><span>Rule</span><span>Effective</span><span>Source</span><span></span></div>
    {#if loading}
      <div class="empty"><span class="spinner"></span><p>Loading rules...</p></div>
    {:else if rules.length === 0}
      <div class="empty"><span class="empty-icon">⚖</span><h2>No rules yet</h2><p>Add the first statutory rule for this organisation.</p>{#if can("statutory_rule.create")}<button class="secondary-button" onclick={() => goto("/app/rules/new")}>Add rule</button>{/if}</div>
    {:else}
      {#each rules as rule (rule.id)}
        <a class="table-row" href={`/app/rules/${rule.id}`}>
          <span class="kind"><b>{rule.kind.replaceAll("_", " ")}</b><small>payload: {JSON.stringify(rule.payload).slice(0, 80)}</small></span>
          <span class="date">{rule.effective_from}{#if rule.effective_to} → {rule.effective_to}{/if}</span>
          <span class="source">{rule.source.slice(0, 48)}</span>
          <span class="row-arrow">→</span>
        </a>
      {/each}
    {/if}
  </section>
</div>

<style>
  .page-wrap { max-width: 1200px; margin: auto; padding: 45px clamp(24px, 5vw, 72px); }
  .page-header { display: flex; align-items: end; justify-content: space-between; }
  .breadcrumb { margin: 0 0 20px; color: #96a19c; font-size: 10px; }
  .page-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 55px); font-weight: 400; letter-spacing: -.06em; }
  .subtitle { max-width: 520px; margin: 10px 0 0; color: #84908c; font-size: 13px; line-height: 1.5; }
  .primary-button, .secondary-button { border: 0; border-radius: 6px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; }
  .primary-button span { margin-left: 17px; color: #b8d69d; font-size: 17px; }
  .toolbar { display: flex; align-items: center; justify-content: space-between; margin: 52px 0 15px; }
  .filters select { border: 1px solid #dbe1d9; border-radius: 6px; background: #fff; padding: 10px 12px; color: #29413e; font-size: 11px; }
  .record-count { color: #9aa49f; font-size: 10px; }
  .error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  .table-card { overflow: hidden; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; }
  .table-header, .table-row { display: grid; grid-template-columns: 1.5fr 1fr 1.4fr 24px; align-items: center; gap: 15px; }
  .table-header { border-bottom: 1px solid #edf0eb; background: #fbfcfa; padding: 12px 18px; color: #9aa49f; font-size: 9px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; }
  .table-row { border-bottom: 1px solid #edf0eb; padding: 15px 18px; color: #465753; font-size: 10px; text-decoration: none; }
  .table-row:hover { background: #fafcf7; }
  .kind b { display: block; color: #405450; font-size: 11px; font-weight: 600; text-transform: capitalize; }
  .kind small { display: block; margin-top: 3px; color: #9aa49f; font-size: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .date { color: #5f726b; }
  .source { color: #84908c; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .row-arrow { color: #9aa49f; text-align: right; }
  .empty { display: grid; justify-items: center; padding: 60px 20px; color: #9aa49f; text-align: center; }
  .empty-icon { color: #c4d3bd; font-size: 34px; }
  .empty h2 { margin: 12px 0 4px; color: #405450; font-family: Georgia, serif; font-size: 19px; font-weight: 400; }
  .empty p { margin: 0 0 16px; font-size: 11px; }
  .spinner { width: 20px; height: 20px; border: 2px solid #e0e6de; border-top-color: #719587; border-radius: 50%; animation: spin .8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 900px) { .table-header, .table-row { grid-template-columns: 1fr; } .row-arrow { display: none; } }
</style>