<script lang="ts">
  import { goto } from "$app/navigation";
  import MemberForm from "../../../../lib/components/MemberForm.svelte";
  import { api } from "../../../../lib/api";
  import { can } from "../../../../lib/stores/auth";

  async function save(input: { first_name: string; last_name: string; email: string; password?: string; role: string }) {
    const created = await api.createMember({
      first_name: input.first_name,
      last_name: input.last_name,
      email: input.email,
      password: input.password ?? "",
      role: input.role
    });
    await goto(`/app/members/${created.member.id}`);
  }
</script>

<svelte:head><title>Add member | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <a class="back-link" href="/app/members">← Back to members</a>
  {#if !can("member.create")}
    <div class="denied"><span class="denied-icon">◎</span><h1>You can't add members.</h1><p>Your role does not include permission to invite people into this organisation.</p><a class="secondary-button" href="/app/members">Return to members</a></div>
  {:else}
    <div class="form-intro"><p class="eyebrow">Team member / New</p><h1>Add a team member.</h1><p>Invite someone into this organisation with a role that matches what they need to do.</p></div>
    <MemberForm submitLabel="Create member" cancelHref="/app/members" onSave={save} />
  {/if}
</div>

<style>
  .page-wrap { max-width: 940px; margin: auto; padding: 42px clamp(22px, 5vw, 68px) 80px; }
  .back-link { color: #79958a; font-size: 11px; text-decoration: none; }
  .form-intro { margin: 45px 0 38px; }
  .eyebrow { margin: 0 0 9px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .form-intro h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(42px, 5vw, 64px); font-weight: 400; letter-spacing: -.065em; }
  .form-intro p:last-child { max-width: 430px; margin: 13px 0 0; color: #84908c; font-size: 13px; line-height: 1.6; }
  .denied { display: grid; justify-items: center; margin-top: 60px; padding: 60px 20px; border: 1px solid #e0e6de; border-radius: 8px; background: #fff; color: #9aa49f; text-align: center; }
  .denied-icon { color: #c4d3bd; font-size: 34px; }
  .denied h1 { margin: 14px 0 4px; color: #405450; font-family: Georgia, serif; font-size: 22px; font-weight: 400; }
  .denied p { margin: 0 0 18px; font-size: 12px; }
  .secondary-button { border: 0; border-radius: 6px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; text-decoration: none; }
</style>