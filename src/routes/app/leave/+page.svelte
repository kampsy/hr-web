<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { api, type LeaveBalance, type LeaveRequest } from "../../../lib/api";
  import { can, user } from "../../../lib/stores/auth";

  let requests = $state<LeaveRequest[]>([]);
  let balances = $state<LeaveBalance[]>([]);
  let status = $state("");
  let kind = $state("");
  let loading = $state(true);
  let error = $state("");

  const KINDS = ["", "annual", "sick", "family_responsibility", "maternity", "paternity", "mothers_day", "forced"];
  const STATUSES = ["", "pending", "approved", "rejected", "cancelled"];

  async function load() {
    loading = true;
    error = "";
    try {
      const [r, b] = await Promise.all([
        api.leaveRequests(status || undefined, kind || undefined),
        api.leaveBalances(undefined, new Date().getFullYear()).catch(() => ({ balances: [] }))
      ]);
      requests = r.requests ?? [];
      balances = b.balances ?? [];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load leave.";
    } finally {
      loading = false;
    }
  }

  onMount(() => void load());
  function onFilter() { void load(); }
</script>

<svelte:head><title>Leave | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <header class="page-header">
    <div>
      <p class="breadcrumb">Workspace / Leave</p>
      <h1>Leave that stays visible.</h1>
      <p class="subtitle">Request, balance, and approval — per Zambian leave entitlements.</p>
    </div>
    {#if can("leave.create")}<button class="primary-button" onclick={() => goto("/app/leave/new")}>Request leave <span aria-hidden="true">+</span></button>{/if}
  </header>

  {#if balances.length > 0}
    <section class="balance-row">
      {#each balances as bal (bal.employee_id)}
        <div class="bal-card"><b>{bal.year} · {bal.employee_id === $user?.id ? "You" : bal.employee_id.slice(0,8)}</b><span>Accrued {bal.accrued} · Taken {bal.taken} · Closing {bal.closing}</span></div>
      {/each}
    </section>
  {/if}

  <section class="toolbar">
    <div class="filters">
      <select bind:value={status} onchange={onFilter}><option value="">All statuses</option>{#each STATUSES.slice(1) as s (s)}<option value={s}>{s}</option>{/each}</select>
      <select bind:value={kind} onchange={onFilter}><option value="">All kinds</option>{#each KINDS.slice(1) as k (k)}<option value={k}>{k.replaceAll("_"," ")}</option>{/each}</select>
    </div>
    <span class="record-count">{requests.length} {requests.length === 1 ? "request" : "requests"}</span>
  </section>

  {#if error}<div class="error-banner" role="alert">{error}</div>{/if}

  <section class="table-card">
    <div class="table-header"><span>Employee</span><span>Kind</span><span>Dates</span><span>Days</span><span>Status</span><span></span></div>
    {#if loading}
      <div class="empty"><span class="spinner"></span><p>Loading leave...</p></div>
    {:else if requests.length === 0}
      <div class="empty"><span class="empty-icon">⧖</span><h2>No leave requests</h2><p>Request leave to see balances and approvals here.</p>{#if can("leave.create")}<button class="secondary-button" onclick={() => goto("/app/leave/new")}>Request leave</button>{/if}</div>
    {:else}
      {#each requests as req (req.id)}
        <a class="table-row" href={`/app/leave/${req.id}`}>
          <span class="person"><span class="avatar">{req.employee_name.split(" ").map(n=>n[0]).join("").slice(0,2)}</span><span><b>{req.employee_name}</b><small>{req.employee_number}</small></span></span>
          <span class="capitalize">{req.kind.replaceAll("_"," ")}{#if req.subtype}<small> · {req.subtype}</small>{/if}</span>
          <span class="date">{req.from_date} → {req.to_date}</span>
          <span>{req.days}</span>
          <span><i class={`status ${req.status}`}>{req.status}</i></span>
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
  .page-header h1 { max-width: 520px; margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 55px); font-weight: 400; letter-spacing: -.06em; }
  .subtitle { margin: 10px 0 0; color: #84908c; font-size: 13px; }
  .primary-button, .secondary-button { border: 0; border-radius: 6px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; }
  .primary-button span { margin-left: 17px; color: #b8d69d; font-size: 17px; }
  .balance-row { display: flex; gap: 10px; margin-top: 30px; }
  .bal-card { border: 1px solid #e0e6de; border-radius: 8px; background: #fff; padding: 12px 16px; }
  .bal-card b { display: block; color: #405450; font-size: 11px; }
  .bal-card span { display: block; margin-top: 4px; color: #5f726b; font-size: 10px; }
  .toolbar { display: flex; align-items: center; justify-content: space-between; margin: 24px 0 15px; }
  .filters { display: flex; gap: 8px; }
  .filters select { border: 1px solid #dbe1d9; border-radius: 6px; background: #fff; padding: 10px 12px; color: #29413e; font-size: 11px; }
  .record-count { color: #9aa49f; font-size: 10px; }
  .error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  .table-card { overflow: hidden; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; }
  .table-header, .table-row { display: grid; grid-template-columns: 1.3fr 1fr 1.1fr .5fr .7fr 24px; align-items: center; gap: 15px; }
  .table-header { border-bottom: 1px solid #edf0eb; background: #fbfcfa; padding: 12px 18px; color: #9aa49f; font-size: 9px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; }
  .table-row { border-bottom: 1px solid #edf0eb; padding: 15px 18px; color: #465753; font-size: 10px; text-decoration: none; }
  .table-row:hover { background: #fafcf7; }
  .person { display: flex; align-items: center; gap: 9px; }
  .avatar { display: grid; width: 30px; height: 30px; flex: 0 0 30px; place-items: center; border-radius: 50%; background: #e3efd8; color: #68896f; font-size: 9px; font-weight: 700; }
  .person b { display: block; color: #405450; font-size: 11px; font-weight: 600; }
  .person small { display: block; margin-top: 3px; color: #9aa49f; font-size: 10px; }
  .capitalize { text-transform: capitalize; }
  .capitalize small { color: #9aa49f; font-size: 9px; text-transform: none; }
  .date { color: #5f726b; }
  .status { border-radius: 99px; padding: 5px 10px; font-size: 9px; font-weight: 700; text-transform: capitalize; }
  .status.pending { background: #fef3e2; color: #b47d2a; }
  .status.approved { background: #eef3e7; color: #5c8169; }
  .status.rejected, .status.cancelled { background: #f8e6e1; color: #a2544c; }
  .row-arrow { color: #9aa49f; text-align: right; }
  .empty { display: grid; justify-items: center; padding: 60px 20px; color: #9aa49f; text-align: center; }
  .empty-icon { color: #c4d3bd; font-size: 34px; }
  .empty h2 { margin: 12px 0 4px; color: #405450; font-family: Georgia, serif; font-size: 19px; font-weight: 400; }
  .empty p { margin: 0 0 16px; font-size: 11px; }
  .spinner { width: 20px; height: 20px; border: 2px solid #e0e6de; border-top-color: #719587; border-radius: 50%; animation: spin .8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 900px) { .table-header, .table-row { grid-template-columns: 1fr; } .row-arrow { display: none; } }
</style>