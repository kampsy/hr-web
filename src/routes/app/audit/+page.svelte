<script lang="ts">
  import { onMount } from "svelte";
  import { api, type AuditEvent } from "../../../lib/api";

  let events = $state<AuditEvent[]>([]);
  let loading = $state(true);
  let error = $state("");

  onMount(async () => {
    try {
      events = (await api.auditEvents()).events;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load the audit trail.";
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head><title>Audit Trail | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <header class="page-header">
    <div>
      <p class="breadcrumb">Manage / Audit trail</p>
      <h1>Every change has a trail.</h1>
      <p class="subtitle">A protected record of decisions made across your workspace.</p>
    </div>
    <div class="record-count"><strong>{events.length}</strong><span>recent events</span></div>
  </header>

  {#if error}<div class="error-banner" role="alert">{error}</div>{/if}

  <section class="audit-card">
    <div class="table-header"><span>Action</span><span>Entity</span><span>Actor</span><span>When</span></div>
    {#if loading}
      <div class="empty"><span class="spinner"></span><p>Loading audit events...</p></div>
    {:else if events.length === 0}
      <div class="empty"><span class="empty-icon">◌</span><h2>No audit events yet</h2><p>Employee, contract, and probation changes will appear here.</p></div>
    {:else}
      {#each events as event, index (event.created_at + event.action + event.entity_id + index)}
        <div class="audit-row">
          <span class="action"><i>{event.action.replaceAll(".", " ")}</i><small>{event.entity_type}</small></span>
          <span class="entity"><b>{event.entity_id || "Workspace"}</b><small>{event.entity_type}</small></span>
          <span class="actor">{event.actor || "System"}</span>
          <span class="when">{new Intl.DateTimeFormat("en-ZM", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(event.created_at))}</span>
        </div>
      {/each}
    {/if}
  </section>
</div>

<style>
  .page-wrap { max-width: 1200px; margin: auto; padding: 45px clamp(24px, 5vw, 72px); }
  .page-header { display: flex; align-items: end; justify-content: space-between; }
  .breadcrumb { margin: 0 0 20px; color: #96a19c; font-size: 10px; }
  .page-header h1 { max-width: 570px; margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 55px); font-weight: 400; letter-spacing: -.06em; }
  .subtitle { margin: 10px 0 0; color: #84908c; font-size: 13px; }
  .record-count { display: flex; align-items: end; gap: 7px; color: #9aa49f; font-size: 10px; }
  .record-count strong { color: #5f8975; font-family: Georgia, serif; font-size: 28px; font-weight: 400; }
  .record-count span { padding-bottom: 4px; }
  .audit-card { overflow: hidden; margin-top: 52px; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; }
  .table-header, .audit-row { display: grid; grid-template-columns: 1.35fr 1fr 1fr 1.1fr; align-items: center; gap: 20px; }
  .table-header { border-bottom: 1px solid #edf0eb; background: #fbfcfa; padding: 12px 20px; color: #9aa49f; font-size: 9px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; }
  .audit-row { border-bottom: 1px solid #edf0eb; padding: 16px 20px; color: #465753; font-size: 10px; }
  .audit-row:last-child { border-bottom: 0; }
  .action, .entity { display: block; }
  .action i { display: inline-block; border-radius: 20px; background: #e5f0df; padding: 6px 9px; color: #65866e; font-size: 9px; font-style: normal; text-transform: capitalize; }
  .action small, .entity small { display: block; margin-top: 5px; color: #a0aaa5; font-size: 9px; text-transform: capitalize; }
  .entity b { color: #405450; font-size: 10px; font-weight: 600; }
  .actor, .when { color: #788780; font-size: 10px; }
  .empty { display: grid; min-height: 320px; place-items: center; align-content: center; text-align: center; }
  .empty-icon { color: #9bb78a; font-size: 28px; }
  .empty h2 { margin: 12px 0 5px; color: #405450; font-family: Georgia, serif; font-size: 22px; font-weight: 400; }
  .empty p { margin: 0; color: #99a49e; font-size: 11px; }
  .spinner { width: 20px; height: 20px; border: 2px solid #dce7d5; border-top-color: #70937b; border-radius: 50%; animation: spin .8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  @media (max-width: 700px) { .page-wrap { padding: 30px 16px; }.page-header { display: block; }.record-count { margin-top: 25px; }.audit-card { margin-top: 35px; }.table-header { display: none; }.audit-row { grid-template-columns: 1fr auto; gap: 12px; padding: 15px; }.actor, .when { text-align: right; }.when { grid-column: 2; grid-row: 1; }.entity { grid-row: 2; }.actor { grid-column: 2; grid-row: 2; } }
</style>
