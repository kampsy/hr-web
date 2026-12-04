<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import Modal from "../../../../lib/components/Modal.svelte";
  import { api, type Employee, type Member } from "../../../../lib/api";
  import { can, user } from "../../../../lib/stores/auth";

  const ROLES = ["super_administrator", "employer_director", "hr_manager", "payroll_officer", "supervisor", "employee"];

  let { params } = $props();
  let member = $state<Member | null>(null);
  let employees = $state<Employee[]>([]);
  let loading = $state(true);
  let error = $state("");
  let busy = $state(false);

  let roleModal = $state(false);
  let linkModal = $state(false);
  let removeModal = $state(false);

  let roleChoice = $state("hr_manager");
  let linkChoice = $state("");
  let confirmEmail = $state("");

  let isSelf = $derived(member !== null && member.id === $user?.id);
  let linkedEmployee = $derived(
    (() => {
      const m = member;
      if (!m?.employee_id) return null;
      return employees.find((e) => e.id === m.employee_id) ?? null;
    })(),
  );
  let roleDirty = $derived(member !== null && roleChoice !== member.role);
  let linkDirty = $derived(member !== null && (linkChoice || "") !== (member.employee_id ?? ""));
  let emailMatches = $derived(
    member !== null && confirmEmail.trim().toLowerCase() === member.email.trim().toLowerCase(),
  );

  async function load() {
    loading = true;
    error = "";
    try {
      const [m, emp] = await Promise.all([api.member(params.id), api.employees()]);
      member = m.member;
      employees = emp.employees ?? [];
      roleChoice = m.member.role;
      linkChoice = m.member.employee_id ?? "";
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load this member.";
    } finally {
      loading = false;
    }
  }

  onMount(() => void load());

  function openRole() {
    if (!member) return;
    roleChoice = member.role;
    confirmEmail = "";
    roleModal = true;
  }

  function openLink() {
    if (!member) return;
    linkChoice = member.employee_id ?? "";
    confirmEmail = "";
    linkModal = true;
  }

  function openRemove() {
    confirmEmail = "";
    removeModal = true;
  }

  async function changeRole() {
    if (!member) return;
    busy = true;
    error = "";
    try {
      member = (await api.updateMemberRole(member.id, roleChoice)).member;
      roleModal = false;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to update role.";
    } finally {
      busy = false;
    }
  }

  async function saveLink() {
    if (!member) return;
    busy = true;
    error = "";
    try {
      member = (await api.linkMember(member.id, linkChoice)).member;
      linkModal = false;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to update the employee link.";
    } finally {
      busy = false;
    }
  }

  async function removeMember() {
    if (!member) return;
    busy = true;
    error = "";
    try {
      await api.deleteMember(member.id);
      await goto("/app/members");
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to remove member.";
      busy = false;
    }
  }
</script>

<svelte:head><title>{member ? `${member.first_name} ${member.last_name}` : "Team member"} | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <a class="back-link" href="/app/members">← Back to members</a>
  {#if loading}
    <div class="loading"><span></span><p>Loading member record...</p></div>
  {:else if error && !member}
    <div class="error-banner" role="alert">{error}<button onclick={() => goto("/app/members")}>Return to members</button></div>
  {:else if member}
    <header class="profile-header">
      <div class="profile-person">
        <span class="large-avatar">{member.first_name.slice(0, 1)}{member.last_name.slice(0, 1)}</span>
        <div>
          <p class="eyebrow">Team member / {member.id.slice(0, 8)}</p>
          <h1>{member.first_name} {member.last_name}{isSelf ? " (you)" : ""}</h1>
          <p>{member.email} · <span class="role-inline">{member.role.replaceAll("_", " ")}</span></p>
        </div>
      </div>
      {#if !isSelf}
        <div class="profile-actions">
          {#if can("member.role_update")}
            <button class="action-link" onclick={openRole}>Change role</button>
          {/if}
          {#if can("member.update")}
            <button class="action-link" onclick={openLink}>{member.employee_id ? "Change link" : "Link record"}</button>
          {/if}
        </div>
      {/if}
    </header>
    {#if error}<div class="error-banner" role="alert">{error}</div>{/if}
    <div class="profile-grid">
      <section class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Account</p><h2>Access details</h2></div><span>01</span></div>
        <dl>
          <div><dt>Full name</dt><dd>{member.first_name} {member.last_name}</dd></div>
          <div><dt>Work email</dt><dd>{member.email}</dd></div>
          <div><dt>Role</dt><dd><i class="role-pill">{member.role.replaceAll("_", " ")}</i></dd></div>
          <div><dt>Access</dt><dd>Active</dd></div>
        </dl>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Self-service</p><h2>Linked employee record</h2></div><span>02</span></div>
        {#if linkedEmployee}
          <a class="linked-card" href={`/app/employees/${linkedEmployee.id}`}>
            <span class="avatar">{linkedEmployee.first_name.slice(0, 1)}{linkedEmployee.last_name.slice(0, 1)}</span>
            <span><b>{linkedEmployee.first_name} {linkedEmployee.last_name}</b><small>{linkedEmployee.employee_number} · {linkedEmployee.position_title || "No position"}</small></span>
            <span class="arrow">→</span>
          </a>
          <p class="helper">This member signs in to see their own record and reports.</p>
        {:else}
          <p class="empty-note">No employee record linked yet. Link one to give this member self-service access.</p>
        {/if}
      </section>
      {#if !isSelf && can("member.remove")}
        <section class="panel danger-panel">
          <div class="panel-heading"><div><p class="eyebrow">Danger zone</p><h2>Revoke access</h2></div><span>03</span></div>
          <p class="helper">Removes {member.first_name} from this organisation immediately. The account is kept but can no longer sign in, and their employee link is cleared.</p>
          <button class="remove-btn" onclick={openRemove}>Remove from organisation</button>
        </section>
      {/if}
    </div>

    <Modal
      open={roleModal}
      eyebrow="Change role"
      title={`Change ${member.first_name}'s role`}
      description="Permissions update immediately and the change is recorded in the audit trail."
      confirmLabel="Confirm change"
      busy={busy}
      confirmDisabled={!roleDirty}
      onClose={() => (roleModal = false)}
      onConfirm={changeRole}
    >
      <div class="role-choice">
        <p class="field-label">New role</p>
        <select bind:value={roleChoice}>
          {#each ROLES as role (role)}<option value={role}>{role.replaceAll("_", " ")}</option>{/each}
        </select>
        <div class="role-preview"><span>{member.role.replaceAll("_", " ")}</span><i>→</i><span class="next">{roleChoice.replaceAll("_", " ")}</span></div>
      </div>
    </Modal>

    <Modal
      open={linkModal}
      eyebrow="Self-service link"
      title={member.employee_id ? `Change ${member.first_name}'s linked record` : `Link ${member.first_name} to a record`}
      description={linkedEmployee ? `This will clear the current link to ${linkedEmployee.first_name} ${linkedEmployee.last_name} if you pick a different record.` : "Their self-service page will show the record you pick."}
      confirmLabel={linkChoice ? "Confirm link" : "Confirm unlink"}
      busy={busy}
      confirmDisabled={!linkDirty}
      onClose={() => (linkModal = false)}
      onConfirm={saveLink}
    >
      <div class="link-choice">
        <p class="field-label">Employee record</p>
        <select bind:value={linkChoice}>
          <option value="">No record</option>
          {#each employees as emp (emp.id)}
            <option value={emp.id}>{emp.first_name} {emp.last_name} ({emp.employee_number})</option>
          {/each}
        </select>
        {#if linkChoice === "" && member.employee_id}
          <p class="helper warn">Choosing "No record" unlinks {member.first_name}; their self-service page will become empty.</p>
        {/if}
      </div>
    </Modal>

    <Modal
      open={removeModal}
      eyebrow="Revoke access"
      title={`Remove ${member.first_name} ${member.last_name}?`}
      description={`${member.email} will lose access to ${$user?.organisation_name ?? "this organisation"} immediately, their employee link will be cleared, and this cannot be undone. Type their email to confirm.`}
      confirmLabel="Remove member"
      variant="danger"
      busy={busy}
      confirmDisabled={!emailMatches}
      onClose={() => (removeModal = false)}
      onConfirm={removeMember}
    >
      <div class="remove-choice">
        <p class="field-label">Type <b>{member.email}</b> to confirm</p>
        <input type="text" bind:value={confirmEmail} placeholder={member.email} autocomplete="off" />
        {#if confirmEmail && !emailMatches}
          <p class="helper warn">The email does not match. Removal stays locked until it does.</p>
        {/if}
      </div>
    </Modal>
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
  .profile-person { display: flex; align-items: center; gap: 16px; }
  .large-avatar { display: grid; width: 66px; height: 66px; place-items: center; border-radius: 18px; background: #dfeacb; color: #5b806b; font-family: Georgia, serif; font-size: 21px; }
  .eyebrow { margin: 0 0 8px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .profile-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 54px); font-weight: 400; letter-spacing: -.06em; }
  .profile-person p:last-child { margin: 8px 0 0; color: #84908c; font-size: 12px; }
  .role-inline { text-transform: capitalize; }
  .profile-actions { display: flex; align-items: center; gap: 10px; }
  .action-link { border: 1px solid #dbe1d9; border-radius: 5px; background: #fff; padding: 9px 13px; color: #29413e; font-size: 11px; font-weight: 700; cursor: pointer; }
  .action-link:hover { border-color: #719587; color: #719587; }
  .profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; }
  .panel { border: 1px solid #e0e6de; border-radius: 8px; background: #fff; padding: 22px; }
  .panel-heading { display: flex; align-items: start; justify-content: space-between; border-bottom: 1px solid #edf0eb; padding-bottom: 16px; }
  .panel-heading h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 22px; font-weight: 400; letter-spacing: -.04em; }
  .panel-heading > span { color: #a0b695; font-size: 10px; font-weight: 700; }
  dl { margin: 4px 0 0; }
  dl > div { display: flex; align-items: center; justify-content: space-between; gap: 15px; border-bottom: 1px solid #f0f2ee; padding: 13px 0; }
  dl > div:last-child { border-bottom: 0; }
  dt { color: #9aa49f; font-size: 10px; }
  dd { max-width: 65%; margin: 0; color: #465753; font-size: 10px; text-align: right; }
  .role-pill { display: inline-block; border-radius: 99px; background: #eef3e7; padding: 5px 10px; color: #5c8169; font-size: 9px; font-weight: 700; text-transform: capitalize; }
  .linked-card { display: flex; align-items: center; gap: 11px; margin-top: 16px; border: 1px solid #e0e6de; border-radius: 7px; padding: 12px; color: #405450; text-decoration: none; }
  .linked-card:hover { border-color: #719587; }
  .avatar { display: grid; width: 32px; height: 32px; flex: 0 0 32px; place-items: center; border-radius: 50%; background: #e3efd8; color: #68896f; font-size: 9px; font-weight: 700; }
  .linked-card b { display: block; font-size: 11px; }
  .linked-card small { display: block; margin-top: 3px; color: #9aa49f; font-size: 10px; }
  .linked-card .arrow { margin-left: auto; color: #9aa49f; }
  .helper { margin: 13px 0 0; color: #9aa49f; font-size: 11px; line-height: 1.5; }
  .helper.warn { color: #a2544c; }
  .empty-note { margin: 18px 0 0; color: #9aa49f; font-size: 11px; line-height: 1.5; }
  .danger-panel { grid-column: 1 / -1; }
  .remove-btn { margin-top: 14px; border: 1px solid #eccfc6; border-radius: 5px; background: #fff; padding: 10px 14px; color: #a2544c; font-size: 11px; font-weight: 700; cursor: pointer; }
  .remove-btn:hover { background: #f8e6e1; }
  .role-choice, .link-choice, .remove-choice { display: grid; gap: 8px; }
  .field-label { margin: 0; color: #42524f; font-size: 10px; font-weight: 700; }
  .field-label b { color: #a2544c; }
  .role-choice select, .link-choice select, .remove-choice input { width: 100%; box-sizing: border-box; border: 1px solid #dbe1d9; border-radius: 5px; outline: 0; background: #fff; padding: 11px; color: #29413e; font-size: 12px; }
  .role-choice select:focus, .link-choice select:focus, .remove-choice input:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }
  .role-preview { display: flex; align-items: center; gap: 9px; margin-top: 6px; color: #9aa49f; font-size: 11px; }
  .role-preview i { font-style: normal; }
  .role-preview .next { color: #5c8169; font-weight: 700; text-transform: capitalize; }
  @media (max-width: 800px) { .profile-grid { grid-template-columns: 1fr; } .profile-header { flex-direction: column; align-items: start; gap: 18px; } }
</style>