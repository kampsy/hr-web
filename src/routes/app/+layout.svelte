<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import { api } from "../../lib/api";
  import { can, loadUser, user } from "../../lib/stores/auth";

  let { children } = $props();
  let loading = $state(true);

  onMount(async () => {
    const loaded = await loadUser();
    if (!loaded) {
      await goto("/login");
    }
    loading = false;
  });

  async function logout() {
    await api.logout().catch(() => undefined);
    await goto("/login");
  }
</script>

{#if loading}
  <div class="loading-screen"><span class="brand-mark">H</span><p>Preparing your workspace</p></div>
{:else if user}
  <div class="app-shell">
    <aside class="sidebar">
      <a class="brand" href="/app"><span class="brand-mark">H</span><span>hrvanta <strong>hr</strong></span></a>
      <div class="workspace-switch"><span class="workspace-icon">{$user!.organisation_name.slice(0, 1).toUpperCase()}</span><span><b>{$user!.organisation_name}</b><small>Workspace</small></span><span class="chevron">⌄</span></div>
      <nav class="primary-nav" aria-label="Primary navigation">
        <p>Workspace</p>
        <a class="active" href="/app"><span>⌂</span><span class="nav-label">Overview</span></a>
        {#if $user?.role === "supervisor" || $user?.role === "employee"}
          <a class={page.url.pathname === "/app/self" ? "active" : ""} href="/app/self"><span>♧</span><span class="nav-label">My record</span></a>
          <a class={page.url.pathname.startsWith("/app/self/payslips") ? "active" : ""} href="/app/self/payslips"><span>▤</span><span class="nav-label">My payslips</span></a>
        {/if}
        <a href="/app/employees"><span>♧</span><span class="nav-label">Employees</span></a>
        <a href="/app/contracts"><span>▤</span><span class="nav-label">Contracts</span></a>
        <a href="/app/probation"><span>◷</span><span class="nav-label">Probation</span></a>
        <a class={page.url.pathname.startsWith("/app/leave") ? "active" : ""} href="/app/leave"><span>⧖</span><span class="nav-label">Leave</span></a>
        {#if $user?.permissions.includes("payroll.view")}
          <a class={page.url.pathname.startsWith("/app/payroll") ? "active" : ""} href="/app/payroll"><span>＄</span><span class="nav-label">Payroll</span></a>
        {/if}
        <p class="nav-section">Manage</p>
        {#if can("member.view")}
          <a class={page.url.pathname.startsWith("/app/members") ? "active" : ""} href="/app/members"><span>◎</span><span class="nav-label">Team members</span></a>
        {/if}
        <a href="/app/settings"><span>⌘</span><span class="nav-label">Reference data</span></a>
        <a class={page.url.pathname.startsWith("/app/rules") ? "active" : ""} href="/app/rules"><span>⌘</span><span class="nav-label">Statutory rules</span></a>
        {#if can("audit.view")}
          <a class={page.url.pathname === "/app/audit" ? "active" : ""} href="/app/audit"><span>◌</span><span class="nav-label">Audit trail</span></a>
        {/if}
      </nav>
      <div class="sidebar-foot"><div class="security-note"><span>✦</span><p><b>Secure by default</b><small>Every change is traceable.</small></p></div><button class="user-menu" onclick={logout}><span class="avatar">{$user!.first_name.slice(0, 1)}{$user!.last_name.slice(0, 1)}</span><span><b>{$user!.first_name} {$user!.last_name}</b><small>{$user!.role.replaceAll("_", " ")}</small></span><span class="logout">↪</span></button></div>
    </aside>
    <main class="content">{@render children()}</main>
  </div>
{/if}

<style>
  .loading-screen { display: grid; min-height: 100vh; place-items: center; align-content: center; gap: 15px; background: #f5f6f2; color: #82908a; font-size: 12px; }.brand-mark { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 9px; background: #1c3235; color: #e4f0d6; font-size: 15px; font-weight: 700; }.loading-screen .brand-mark { animation: pulse 1.4s infinite ease-in-out; }@keyframes pulse { 50% { opacity: .45; transform: scale(.94); } }.app-shell { display: flex; min-height: 100vh; background: #f5f6f2; }.sidebar { display: flex; width: 240px; flex: 0 0 240px; flex-direction: column; background: #1c3235; padding: 29px 18px 18px; color: #e9f0e7; }.brand { display: inline-flex; align-items: center; gap: 10px; color: #f1f5e9; font-size: 16px; font-weight: 500; letter-spacing: -.04em; text-decoration: none; padding: 0 10px; }.brand strong { color: #b8d69d; }.workspace-switch { display: flex; align-items: center; gap: 9px; margin-top: 45px; border: 1px solid #ffffff18; border-radius: 7px; padding: 10px; }.workspace-icon, .avatar { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 7px; background: #b8d69d; color: #27403c; font-size: 11px; font-weight: 700; }.workspace-switch b, .workspace-switch small, .user-menu b, .user-menu small { display: block; max-width: 145px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.workspace-switch b { color: #edf3e8; font-size: 10px; }.workspace-switch small, .user-menu small { margin-top: 3px; color: #91a59c; font-size: 9px; text-transform: capitalize; }.chevron { margin-left: auto; color: #8ca69a; }.primary-nav { margin-top: 38px; }.primary-nav p { margin: 0 10px 10px; color: #769087; font-size: 9px; font-weight: 700; letter-spacing: .13em; text-transform: uppercase; }.primary-nav .nav-section { margin-top: 28px; }.primary-nav a { display: flex; align-items: center; gap: 11px; margin: 3px 0; border-radius: 6px; padding: 10px; color: #a7b9af; font-size: 11px; text-decoration: none; }.primary-nav a > span:first-child { width: 15px; color: #78968a; font-size: 15px; text-align: center; }.primary-nav a.active { background: #e6f0dc; color: #24403b; font-weight: 700; }.primary-nav a.active > span:first-child { color: #62826c; }.sidebar-foot { margin-top: auto; }.security-note { display: flex; gap: 9px; margin: 15px 7px 20px; border-top: 1px solid #ffffff15; padding-top: 18px; }.security-note > span { color: #b8d69d; }.security-note p { margin: 0; }.security-note b, .security-note small { display: block; }.security-note b { color: #b4c8bc; font-size: 10px; }.security-note small { margin-top: 4px; color: #718980; font-size: 9px; }.user-menu { display: flex; width: 100%; align-items: center; gap: 8px; border: 0; border-top: 1px solid #ffffff14; background: transparent; padding: 17px 5px 0; color: inherit; text-align: left; }.avatar { width: 27px; height: 27px; border-radius: 50%; background: #769587; color: #eff5e9; font-size: 9px; }.user-menu b { color: #e8f0e5; font-size: 10px; font-weight: 600; }.logout { margin-left: auto; color: #82a297; font-size: 16px; }.content { min-width: 0; flex: 1; }@media (max-width: 760px) { .sidebar { width: 64px; flex-basis: 64px; padding: 20px 10px; }.brand { padding: 0 6px; }.brand > span:last-child, .workspace-switch > span:not(.workspace-icon), .primary-nav p, .primary-nav .nav-label, .security-note, .user-menu > span:not(.avatar):not(.logout) { display: none; }.workspace-switch { margin-top: 35px; justify-content: center; border: 0; padding: 8px 0; }.primary-nav { margin-top: 28px; }.primary-nav a { justify-content: center; padding: 12px 5px; }.primary-nav a > span:first-child { font-size: 18px; }.primary-nav a.active { border-radius: 8px; }.user-menu { justify-content: center; padding-top: 14px; }.logout { display: none; } }
</style>
