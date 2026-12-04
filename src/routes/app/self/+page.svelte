<script lang="ts">
  import { onMount } from "svelte";
  import { api, type Employee } from "../../../lib/api";
  import { user } from "../../../lib/stores/auth";

  let records = $state<Employee[]>([]);
  let loading = $state(true);
  let error = $state("");

  onMount(async () => {
    try {
      records = (await api.myEmployee()).employees ?? [];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load your record.";
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head><title>My record | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <header class="page-header">
    <div>
      <p class="breadcrumb">Workspace / My record</p>
      <h1>Your record.</h1>
      <p class="subtitle">{$user?.role === "supervisor" ? "Your details, and the people you supervise." : "Your personal and employment details."}</p>
    </div>
  </header>

  {#if loading}
    <div class="loading"><span></span><p>Loading your record...</p></div>
  {:else if error}
    <div class="error-banner" role="alert">{error}</div>
  {:else if records.length === 0}
    <section class="empty-card">
      <span class="empty-icon">♧</span>
      <h2>No linked record yet</h2>
      <p>Your account is not linked to an employee record. Ask an administrator to link you in Team members.</p>
    </section>
  {:else}
    <div class="records">
      {#each records as employee (employee.id)}
        <section class="card">
          <div class="card-head"><span class="large-avatar">{employee.first_name.slice(0, 1)}{employee.last_name.slice(0, 1)}</span><div><p class="eyebrow">Employee record / {employee.employee_number}</p><h2>{employee.first_name} {employee.last_name}</h2><p class="role-line">{employee.position_title || "Position not assigned"} · {employee.department_name || "Department not assigned"}</p></div><span class="status">{employee.employment_status}</span></div>
          <div class="grid">
            <div class="panel"><div class="heading"><div><p class="eyebrow">Identity</p><h3>Personal details</h3></div><span>01</span></div><dl><div><dt>Work email</dt><dd>{employee.email || "Not provided"}</dd></div><div><dt>Phone number</dt><dd>{employee.phone || "Not provided"}</dd></div><div><dt>NRC / ID number</dt><dd>{employee.nrc_number || "Not provided"}</dd></div></dl></div>
            <div class="panel"><div class="heading"><div><p class="eyebrow">Employment</p><h3>Current arrangement</h3></div><span>02</span></div><dl><div><dt>Start date</dt><dd>{new Intl.DateTimeFormat("en-ZM", { day: "numeric", month: "long", year: "numeric" }).format(new Date(employee.start_date))}</dd></div><div><dt>Legal category</dt><dd class="capitalize">{employee.legal_category.replaceAll("_", " ")}</dd></div><div><dt>Contract type</dt><dd class="capitalize">{employee.contract_type.replaceAll("_", " ")}</dd></div><div><dt>Supervisor</dt><dd>{employee.supervisor_name || "Not assigned"}</dd></div></dl></div>
            <div class="panel"><div class="heading"><div><p class="eyebrow">Statutory</p><h3>Registrations</h3></div><span>03</span></div><dl><div><dt>NAPSA registration</dt><dd>{employee.napsa_number || "Not provided"}</dd></div><div><dt>NHIMA registration</dt><dd>{employee.nhima_number || "Not provided"}</dd></div><div><dt>Pension arrangement</dt><dd class="capitalize">{employee.pension_arrangement || "Not provided"}</dd></div><div><dt>Gratuity arrangement</dt><dd class="capitalize">{employee.gratuity_arrangement || "Not provided"}</dd></div></dl></div>
          </div>
        </section>
      {/each}
    </div>
  {/if}
</div>

<style>
  .page-wrap { max-width: 1050px; margin: auto; padding: 45px clamp(22px, 5vw, 68px) 80px; }
  .page-header { display: flex; align-items: end; justify-content: space-between; }
  .breadcrumb { margin: 0 0 20px; color: #96a19c; font-size: 10px; }
  .page-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 54px); font-weight: 400; letter-spacing: -.06em; }
  .subtitle { margin: 10px 0 0; color: #84908c; font-size: 13px; }
  .loading { display: grid; min-height: 350px; place-items: center; align-content: center; color: #8d9993; font-size: 11px; }
  .loading span { width: 20px; height: 20px; border: 2px solid #dce7d5; border-top-color: #70937b; border-radius: 50%; animation: spin .8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  .empty-card { display: grid; min-height: 300px; place-items: center; align-content: center; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; margin-top: 45px; padding: 30px; text-align: center; }
  .empty-icon { color: #9bb78a; font-size: 28px; }
  .empty-card h2 { margin: 12px 0 5px; color: #405450; font-family: Georgia, serif; font-size: 22px; font-weight: 400; }
  .empty-card p { max-width: 380px; margin: 0; color: #99a49e; font-size: 11px; line-height: 1.6; }
  .records { display: grid; gap: 18px; margin-top: 45px; }
  .card { border: 1px solid #e0e6de; border-radius: 8px; background: #fff; padding: 24px; }
  .card-head { display: flex; align-items: center; gap: 14px; border-bottom: 1px solid #edf0eb; padding-bottom: 20px; }
  .large-avatar { display: grid; width: 56px; height: 56px; flex: 0 0 56px; place-items: center; border-radius: 15px; background: #dfeacb; color: #5b806b; font-family: Georgia, serif; font-size: 19px; }
  .eyebrow { margin: 0 0 6px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .card-head h2 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: 26px; font-weight: 400; letter-spacing: -.04em; }
  .role-line { margin: 6px 0 0; color: #84908c; font-size: 11px; text-transform: capitalize; }
  .status { margin-left: auto; border-radius: 20px; background: #e5f0df; padding: 7px 10px; color: #65866e; font-size: 9px; text-transform: capitalize; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 13px; margin-top: 18px; }
  .panel { border: 1px solid #edf0eb; border-radius: 8px; padding: 18px; }
  .heading { display: flex; align-items: start; justify-content: space-between; border-bottom: 1px solid #f0f2ee; padding-bottom: 12px; }
  .heading h3 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 18px; font-weight: 400; }
  .heading > span { color: #a0b695; font-size: 9px; font-weight: 700; }
  dl { margin: 4px 0 0; }
  dl > div { display: flex; align-items: baseline; justify-content: space-between; gap: 15px; border-bottom: 1px solid #f0f2ee; padding: 12px 0; }
  dl > div:last-child { border-bottom: 0; }
  dt { color: #9aa49f; font-size: 10px; }
  dd { max-width: 60%; margin: 0; color: #465753; font-size: 10px; text-align: right; }
  .capitalize { text-transform: capitalize; }
  @media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
</style>