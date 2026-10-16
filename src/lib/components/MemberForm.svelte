<script lang="ts">
  import { untrack } from "svelte";

  const ROLES = ["super_administrator", "employer_director", "hr_manager", "payroll_officer", "supervisor", "employee"];

  type MemberInput = {
    first_name: string;
    last_name: string;
    email: string;
    password?: string;
    role: string;
  };

  let {
    initial = null,
    submitLabel,
    cancelHref,
    isEdit = false,
    onSave
  }: {
    initial?: { first_name: string; last_name: string; email: string; role: string } | null;
    submitLabel: string;
    cancelHref: string;
    isEdit?: boolean;
    onSave: (input: MemberInput) => Promise<void>;
  } = $props();

  let form = $state<MemberInput>(
    untrack(() => ({
      first_name: initial?.first_name ?? "",
      last_name: initial?.last_name ?? "",
      email: initial?.email ?? "",
      password: "",
      role: initial?.role ?? "hr_manager"
    })),
  );
  let error = $state("");
  let loading = $state(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    loading = true;
    error = "";
    try {
      await onSave({ ...form, password: form.password || undefined });
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to save member.";
    } finally {
      loading = false;
    }
  }
</script>

<form onsubmit={submit}>
  <section class="form-section">
    <div class="section-label">
      <span>01</span>
      <div><h2>Account</h2><p>{isEdit ? "Keep the member's identity current." : "Who you are inviting into the workspace."}</p></div>
    </div>
    <div class="fields two">
      <div><label for="first">First name</label><input id="first" bind:value={form.first_name} required /></div>
      <div><label for="last">Last name</label><input id="last" bind:value={form.last_name} required /></div>
      <div class="wide"><label for="email">Work email</label><input id="email" type="email" bind:value={form.email} required disabled={isEdit} /></div>
      {#if !isEdit}
        <div class="wide"><label for="password">Password <small>Min 12 characters — share it with the new member</small></label><input id="password" type="password" bind:value={form.password} required minlength={12} /></div>
      {/if}
      <div class="wide"><label for="role">Role</label><select id="role" bind:value={form.role}>{#each ROLES as role (role)}<option value={role}>{role.replaceAll("_", " ")}</option>{/each}</select></div>
    </div>
  </section>
  {#if error}<div class="form-error" role="alert">{error}</div>{/if}
  <div class="form-actions">
    <a href={cancelHref}>Cancel</a>
    <button disabled={loading}>{loading ? "Saving..." : submitLabel}</button>
  </div>
</form>

<style>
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
  input, select { width: 100%; box-sizing: border-box; border: 1px solid #dbe1d9; border-radius: 5px; outline: 0; background: #fff; padding: 12px; color: #29413e; font-size: 12px; }
  input:focus, select:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }
  input:disabled { background: #f4f6f1; color: #9aa49f; }
  .fields > div { margin-bottom: 21px; }
  .form-error { margin: 22px 27px 0; color: #a2544c; font-size: 11px; }
  .form-actions { display: flex; justify-content: flex-end; gap: 18px; padding: 21px 27px; }
  .form-actions a { align-self: center; color: #79958a; font-size: 11px; text-decoration: none; }
  .form-actions button { border: 0; border-radius: 5px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; }
  .form-actions button:disabled { opacity: .6; }
  @media (max-width: 800px) { .form-section { grid-template-columns: 1fr; } }
</style>