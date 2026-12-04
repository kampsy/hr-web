<script lang="ts">
  import { onMount } from "svelte";
  import { api, type Department, type Position } from "../../../lib/api";

  let departments = $state<Department[]>([]);
  let positions = $state<Position[]>([]);
  let loading = $state(true);
  let error = $state("");
  let deptForm = $state({ name: "", description: "" });
  let posForm = $state({ title: "", department_id: "", description: "" });
  let creatingDept = $state(false);
  let creatingPos = $state(false);
  let formError = $state("");

  async function load() {
    loading = true;
    error = "";
    try {
      const [dept, pos] = await Promise.all([api.departments(), api.positions()]);
      departments = dept.departments ?? [];
      positions = pos.positions ?? [];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load reference data.";
    } finally {
      loading = false;
    }
  }

  onMount(load);

  async function addDepartment(event: SubmitEvent) {
    event.preventDefault();
    creatingDept = true;
    formError = "";
    try {
      await api.createDepartment({ name: deptForm.name, description: deptForm.description || undefined });
      deptForm = { name: "", description: "" };
      await load();
    } catch (cause) {
      formError = cause instanceof Error ? cause.message : "Unable to add department.";
    } finally {
      creatingDept = false;
    }
  }

  async function addPosition(event: SubmitEvent) {
    event.preventDefault();
    creatingPos = true;
    formError = "";
    try {
      await api.createPosition({ title: posForm.title, department_id: posForm.department_id || undefined, description: posForm.description || undefined });
      posForm = { title: "", department_id: "", description: "" };
      await load();
    } catch (cause) {
      formError = cause instanceof Error ? cause.message : "Unable to add position.";
    } finally {
      creatingPos = false;
    }
  }
</script>

<svelte:head><title>Settings | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <header class="page-header">
    <div>
      <p class="breadcrumb">Manage / Settings</p>
      <h1>Reference data.</h1>
      <p class="subtitle">Departments and positions your employee records can draw from.</p>
    </div>
  </header>

  {#if error}<div class="error-banner" role="alert">{error}</div>{/if}
  {#if formError}<div class="error-banner" role="alert">{formError}</div>{/if}

  <div class="settings-grid">
    <section class="panel">
      <div class="panel-heading"><div><p class="eyebrow">Organisation</p><h2>Departments</h2></div><span>{departments.length}</span></div>
      <div class="list">
        {#if loading}
          <p class="muted">Loading departments...</p>
        {:else if departments.length === 0}
          <p class="muted">No departments yet.</p>
        {:else}
          {#each departments as dept (dept.id)}
            <div class="item"><div><b>{dept.name}</b><small>{dept.description || "No description"}</small></div><span class="count">{dept.position_count} position{dept.position_count === 1 ? "" : "s"}</span></div>
          {/each}
        {/if}
      </div>
      <form class="add-form" onsubmit={addDepartment}><input bind:value={deptForm.name} placeholder="Department name" required /><input bind:value={deptForm.description} placeholder="Description (optional)" /><button disabled={creatingDept}>{creatingDept ? "Adding..." : "Add department"}</button></form>
    </section>

    <section class="panel">
      <div class="panel-heading"><div><p class="eyebrow">Organisation</p><h2>Positions</h2></div><span>{positions.length}</span></div>
      <div class="list">
        {#if loading}
          <p class="muted">Loading positions...</p>
        {:else if positions.length === 0}
          <p class="muted">No positions yet.</p>
        {:else}
          {#each positions as pos (pos.id)}
            <div class="item"><div><b>{pos.title}</b><small>{pos.department_name || "No department"} · {pos.description || "No description"}</small></div></div>
          {/each}
        {/if}
      </div>
      <form class="add-form" onsubmit={addPosition}><input bind:value={posForm.title} placeholder="Position title" required /><select bind:value={posForm.department_id}><option value="">No department</option>{#each departments as dept (dept.id)}<option value={dept.id}>{dept.name}</option>{/each}</select><input bind:value={posForm.description} placeholder="Description (optional)" /><button disabled={creatingPos}>{creatingPos ? "Adding..." : "Add position"}</button></form>
    </section>
  </div>
</div>

<style>
  .page-wrap { max-width: 1200px; margin: auto; padding: 45px clamp(24px, 5vw, 72px); }
  .page-header { display: flex; align-items: end; justify-content: space-between; }
  .breadcrumb { margin: 0 0 20px; color: #96a19c; font-size: 10px; }
  .page-header h1 { max-width: 570px; margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 55px); font-weight: 400; letter-spacing: -.06em; }
  .subtitle { margin: 10px 0 0; color: #84908c; font-size: 13px; }
  .error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  .settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 52px; }
  .panel { border: 1px solid #e0e6de; border-radius: 8px; background: #fff; padding: 22px; }
  .panel-heading { display: flex; align-items: start; justify-content: space-between; border-bottom: 1px solid #edf0eb; padding-bottom: 16px; }
  .panel-heading .eyebrow { margin: 0 0 8px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .panel-heading h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 22px; font-weight: 400; letter-spacing: -.04em; }
  .panel-heading > span { color: #a0b695; font-size: 18px; }
  .list { margin: 6px 0; }
  .item { display: flex; align-items: center; justify-content: space-between; gap: 15px; border-bottom: 1px solid #f0f2ee; padding: 13px 0; }
  .item:last-child { border-bottom: 0; }
  .item b { display: block; color: #405450; font-size: 11px; font-weight: 600; }
  .item small { display: block; margin-top: 3px; color: #9aa49f; font-size: 10px; }
  .item .count { color: #5f8975; font-size: 10px; white-space: nowrap; }
  .muted { color: #9aa49f; font-size: 11px; }
  .add-form { display: grid; gap: 9px; margin-top: 14px; border-top: 1px solid #edf0eb; padding-top: 16px; }
  .add-form input, .add-form select { width: 100%; box-sizing: border-box; border: 1px solid #dbe1d9; border-radius: 5px; outline: 0; background: #fff; padding: 11px; color: #29413e; font-size: 11px; }
  .add-form input:focus, .add-form select:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }
  .add-form button { border: 0; border-radius: 5px; background: #1c3235; padding: 11px 13px; color: #f1f5e9; font-size: 11px; font-weight: 700; }
  .add-form button:disabled { opacity: .6; }
  @media (max-width: 800px) { .settings-grid { grid-template-columns: 1fr; } }
</style>