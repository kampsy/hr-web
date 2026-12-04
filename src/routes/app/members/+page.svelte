<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { api, type Employee, type Member } from "../../../lib/api";
  import { can } from "../../../lib/stores/auth";

  let members = $state<Member[]>([]);
  let employees = $state<Employee[]>([]);
  let search = $state("");
  let loading = $state(true);
  let error = $state("");

  let filtered = $derived(
    search.trim() === ""
      ? members
      : members.filter((m) => `${m.first_name} ${m.last_name} ${m.email}`.toLowerCase().includes(search.trim().toLowerCase())),
  );

  function linkedLabel(member: Member): string | null {
    if (!member.employee_id) return null;
    const emp = employees.find((e) => e.id === member.employee_id);
    return emp ? `${emp.first_name} ${emp.last_name} (${emp.employee_number})` : "Linked record";
  }

  async function load() {
    loading = true;
    error = "";
    try {
      const [m, emp] = await Promise.all([api.members(), api.employees()]);
      members = m.members ?? [];
      employees = emp.employees ?? [];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load members.";
    } finally {
      loading = false;
    }
  }

  function submitSearch(event: SubmitEvent) {
    event.preventDefault();
  }

  onMount(() => void load());
</script>

<svelte:head><title>Team members | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <header class="page-header">
    <div>
      <p class="breadcrumb">Manage / Team members</p>
      <h1>Organisation members.</h1>
      <p class="subtitle">Who can sign in and what they can do.</p>
    </div>
    {#if can("member.create")}
      <button class="primary-button" onclick={() => goto("/app/members/new")}>Add member <span aria-hidden="true">+</span></button>
    {/if}
  </header>

  <section class="toolbar">
    <form onsubmit={submitSearch}>
      <span class="search-icon">⌕</span>
      <input aria-label="Search members" bind:value={search} placeholder="Search by name or email" />
    </form>
    <span class="record-count">{filtered.length} {filtered.length === 1 ? "member" : "members"}</span>
  </section>

  {#if error}<div class="error-banner" role="alert">{error}</div>{/if}

  <section class="table-card">
    <div class="table-header"><span>Member</span><span>Role</span><span>Linked record</span><span></span></div>
    {#if loading}
      <div class="empty"><span class="spinner"></span><p>Loading members...</p></div>
    {:else if filtered.length === 0}
      <div class="empty"><span class="empty-icon">◎</span><h2>No members found</h2><p>{search.trim() === "" ? "Add your first member to invite people into the workspace." : "Try a different search."}</p>{#if can("member.create") && search.trim() === ""}<button class="secondary-button" onclick={() => goto("/app/members/new")}>Add member</button>{/if}</div>
    {:else}
      {#each filtered as member (member.id)}
        <a class="table-row" href={`/app/members/${member.id}`}>
          <span class="person"><span class="avatar">{member.first_name.slice(0, 1)}{member.last_name.slice(0, 1)}</span><span><b>{member.first_name} {member.last_name}</b><small>{member.email}</small></span></span>
          <span><i class="role-pill">{member.role.replaceAll("_", " ")}</i></span>
          <span class="linked">{linkedLabel(member) ?? "—"}</span>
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
  .page-header h1 { max-width: 570px; margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 55px); font-weight: 400; letter-spacing: -.06em; }
  .subtitle { margin: 10px 0 0; color: #84908c; font-size: 13px; }
  .primary-button, .secondary-button { border: 0; border-radius: 6px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; }
  .primary-button span { margin-left: 17px; color: #b8d69d; font-size: 17px; }
  .toolbar { display: flex; align-items: center; justify-content: space-between; margin: 52px 0 15px; }
  .toolbar form { display: flex; width: min(100%, 400px); align-items: center; border: 1px solid #dce3da; border-radius: 6px; background: #fff; }
  .search-icon { padding-left: 12px; color: #81908a; font-size: 18px; }
  .toolbar input { min-width: 0; flex: 1; border: 0; outline: 0; background: transparent; padding: 12px 9px; color: #29413e; font-size: 11px; }
  .record-count { color: #9aa49f; font-size: 10px; }
  .error-banner { margin: 14px 0; border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  .table-card { overflow: hidden; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; }
  .table-header, .table-row { display: grid; grid-template-columns: 1.5fr 1fr 1.3fr 24px; align-items: center; gap: 15px; }
  .table-header { border-bottom: 1px solid #edf0eb; background: #fbfcfa; padding: 12px 18px; color: #9aa49f; font-size: 9px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; }
  .table-row { border-bottom: 1px solid #edf0eb; padding: 15px 18px; color: #465753; font-size: 10px; text-decoration: none; transition: background .15s; }
  .table-row:last-child { border-bottom: 0; }
  .table-row:hover { background: #fafcf7; }
  .person { display: flex; align-items: center; gap: 9px; }
  .avatar { display: grid; width: 30px; height: 30px; flex: 0 0 30px; place-items: center; border-radius: 50%; background: #e3efd8; color: #68896f; font-size: 9px; font-weight: 700; }
  .person b { display: block; color: #405450; font-size: 11px; font-weight: 600; }
  .person small { display: block; margin-top: 3px; color: #9aa49f; font-size: 10px; }
  .role-pill { display: inline-block; border-radius: 99px; background: #eef3e7; padding: 6px 10px; color: #5c8169; font-size: 9px; font-weight: 700; text-transform: capitalize; }
  .linked { color: #5f726b; }
  .row-arrow { color: #9aa49f; text-align: right; }
  .empty { display: grid; justify-items: center; padding: 60px 20px; color: #9aa49f; text-align: center; }
  .empty-icon { color: #c4d3bd; font-size: 34px; }
  .empty h2 { margin: 12px 0 4px; color: #405450; font-family: Georgia, serif; font-size: 19px; font-weight: 400; }
  .empty p { margin: 0 0 16px; font-size: 11px; }
  .spinner { width: 20px; height: 20px; border: 2px solid #e0e6de; border-top-color: #719587; border-radius: 50%; animation: spin .8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 900px) { .table-header, .table-row { grid-template-columns: 1fr; gap: 8px; } .row-arrow { display: none; } }
</style>