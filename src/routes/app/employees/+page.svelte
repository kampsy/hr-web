<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { api, type Employee } from "../../../lib/api";
  import { can } from "../../../lib/stores/auth";

  let employees = $state<Employee[]>([]);
  let search = $state("");
  let loading = $state(true);
  let error = $state("");

  const formatDate = (date: string) => new Intl.DateTimeFormat("en-ZM", { day: "numeric", month: "short", year: "numeric" }).format(new Date(date));

  function isPermanent(employee: Employee) {
    return (employee.current_contract_type ?? employee.contract_type) === "permanent";
  }

  function formatEndDate(employee: Employee) {
    if (employee.employment_end_date) return formatDate(employee.employment_end_date);
    return isPermanent(employee) ? "No scheduled end date" : "Not recorded";
  }

  async function loadEmployees() {
    loading = true;
    error = "";
    try {
      employees = (await api.employees(search)).employees ?? [];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load employees.";
    } finally {
      loading = false;
    }
  }

  function submitSearch(event: SubmitEvent) {
    event.preventDefault();
    void loadEmployees();
  }

  onMount(() => void loadEmployees());
</script>

<svelte:head><title>Employees | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <header class="page-header"><div><p class="breadcrumb">Workspace / Employees</p><h1>Your people.</h1><p class="subtitle">The source of truth for every HR decision that follows.</p></div>{#if can("employee.create")}<button class="primary-button" onclick={() => goto("/app/employees/new")}>Add employee <span aria-hidden="true">+</span></button>{/if}</header>
  <section class="toolbar"><form onsubmit={submitSearch}><span class="search-icon">⌕</span><input aria-label="Search employees" bind:value={search} placeholder="Search by name or employee number" /><button type="submit">Search</button></form><span class="record-count">{employees.length} {employees.length === 1 ? "record" : "records"}</span></section>
  {#if error}<div class="error-banner" role="alert">{error}</div>{/if}
  <section class="table-card">
    <div class="table-header"><span>Employee</span><span>Position</span><span>Category</span><span>Status</span><span>Start date</span><span>End date</span><span></span></div>
    {#if loading}
      <div class="empty"><span class="spinner"></span><p>Loading employee records...</p></div>
    {:else if employees.length === 0}
      <div class="empty"><span class="empty-icon">♧</span><h2>No employee records yet</h2><p>Add your first employee to begin building the workspace.</p>{#if can("employee.create")}<button class="secondary-button" onclick={() => goto("/app/employees/new")}>Add first employee</button>{/if}</div>
    {:else}
      {#each employees as employee (employee.id)}
        <a class="table-row" href={`/app/employees/${employee.id}`}><span class="person"><span class="avatar">{employee.first_name.slice(0, 1)}{employee.last_name.slice(0, 1)}</span><span><b>{employee.first_name} {employee.last_name}</b><small>{employee.employee_number}</small></span></span><span class="position"><b>{employee.position_title || "Not assigned"}</b><small>{employee.department_name || "No department"}</small></span><span class="category">{employee.legal_category.replaceAll("_", " ")}</span><span class="status-cell"><i class={`status ${employee.employment_status}`}>{employee.employment_status}</i></span><span class="date">{formatDate(employee.start_date)}</span><span class="end-date">{formatEndDate(employee)}</span><span class="row-arrow">→</span></a>
      {/each}
    {/if}
  </section>
</div>

<style>
  .page-wrap { max-width: 1200px; margin: auto; padding: 45px clamp(24px, 5vw, 72px); }.page-header { display: flex; align-items: end; justify-content: space-between; }.breadcrumb { margin: 0 0 20px; color: #96a19c; font-size: 10px; }.page-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 55px); font-weight: 400; letter-spacing: -.06em; }.subtitle { margin: 10px 0 0; color: #84908c; font-size: 13px; }.primary-button, .secondary-button { border: 0; border-radius: 6px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; }.primary-button span { margin-left: 17px; color: #b8d69d; font-size: 17px; }.toolbar { display: flex; align-items: center; justify-content: space-between; margin: 52px 0 15px; }.toolbar form { display: flex; width: min(100%, 400px); align-items: center; border: 1px solid #dce3da; border-radius: 6px; background: #fff; }.search-icon { padding-left: 12px; color: #81908a; font-size: 18px; }.toolbar input { min-width: 0; flex: 1; border: 0; outline: 0; background: transparent; padding: 12px 9px; color: #29413e; font-size: 11px; }.toolbar form button { border: 0; border-left: 1px solid #e6ebe4; background: transparent; padding: 11px 13px; color: #638a78; font-size: 10px; font-weight: 700; }.record-count { color: #9aa49f; font-size: 10px; }.table-card { overflow: hidden; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; }.table-header, .table-row { display: grid; grid-template-columns: 1.5fr 1.2fr 1fr .8fr .9fr 1.35fr 24px; align-items: center; gap: 15px; }.table-header { border-bottom: 1px solid #edf0eb; background: #fbfcfa; padding: 12px 18px; color: #9aa49f; font-size: 9px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; }.table-row { border-bottom: 1px solid #edf0eb; padding: 15px 18px; color: #465753; font-size: 10px; text-decoration: none; transition: background .15s; }.table-row:last-child { border-bottom: 0; }.table-row:hover { background: #fafcf7; }.person, .position { display: flex; align-items: center; gap: 9px; }.avatar { display: grid; width: 30px; height: 30px; flex: 0 0 30px; place-items: center; border-radius: 50%; background: #e3efd8; color: #68896f; font-size: 9px; font-weight: 700; }.person b, .person small, .position b, .position small { display: block; }.person b, .position b { color: #405450; font-size: 10px; font-weight: 700; }.person small, .position small { margin-top: 4px; color: #a0aaa5; font-size: 9px; }.category { color: #71817b; font-size: 9px; text-transform: capitalize; }.status { display: inline-block; border-radius: 20px; background: #e5f0df; padding: 5px 8px; color: #65866e; font-size: 9px; font-style: normal; text-transform: capitalize; }.status.inactive { background: #f0e8e5; color: #a07067; }.date, .end-date { color: #7e8c86; font-size: 10px; }.row-arrow { color: #93aa9d; font-size: 15px; }.empty { display: grid; min-height: 300px; place-items: center; align-content: center; text-align: center; }.empty-icon { color: #9bb78a; font-size: 28px; }.empty h2 { margin: 12px 0 5px; color: #405450; font-family: Georgia, serif; font-size: 22px; font-weight: 400; }.empty p { margin: 0 0 20px; color: #99a49e; font-size: 11px; }.secondary-button { background: #e3efd8; color: #54745e; }.spinner { width: 20px; height: 20px; border: 2px solid #dce7d5; border-top-color: #70937b; border-radius: 50%; animation: spin .8s linear infinite; }@keyframes spin { to { transform: rotate(360deg); } }.error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }@media (max-width: 850px) { .table-header { display: none; }.table-row { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "person status" "start arrow" "end arrow"; gap: 10px; }.position, .category { display: none; }.person { grid-area: person; min-width: 0; }.status-cell { grid-area: status; }.date { grid-area: start; }.end-date { grid-area: end; min-width: 0; overflow-wrap: anywhere; }.date::before { content: "Start · "; color: #9aa49f; }.end-date::before { content: "End · "; color: #9aa49f; }.row-arrow { grid-area: arrow; align-self: center; justify-self: end; }.toolbar { margin-top: 35px; } }@media (max-width: 520px) { .page-wrap { padding: 30px 16px; }.page-header { display: block; }.page-header button { margin-top: 25px; }.toolbar { display: block; }.toolbar form { width: 100%; }.record-count { display: block; margin-top: 10px; } }
</style>
