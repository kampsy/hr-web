<script lang="ts">
  import { goto } from "$app/navigation";
  import { api } from "../../lib/api";

  let email = $state("");
  let password = $state("");
  let error = $state("");
  let loading = $state(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    error = "";
    loading = true;
    try {
      await api.login({ email, password });
      await goto("/app");
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to sign in.";
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head><title>Sign in | Bwalia HR</title></svelte:head>

<main class="auth-page">
  <section class="auth-aside">
    <a class="brand" href="/"><span class="brand-mark">B</span><span>bwalia <strong>hr</strong></span></a>
    <div class="aside-copy"><p class="eyebrow">A clearer working day</p><h1>Your people work deserves a steady centre.</h1><p>Secure employee records, practical workflows and compliance signals for teams building with intention.</p></div>
    <span class="aside-foot">Zambia · Workforce operations</span>
  </section>
  <section class="auth-panel">
    <div class="auth-card">
      <p class="eyebrow">Welcome back</p>
      <h2>Sign in to your workspace</h2>
      <p class="intro">Continue where your team left off.</p>
      <form onsubmit={submit}>
        <label for="email">Work email</label>
        <input id="email" type="email" autocomplete="email" bind:value={email} placeholder="you@company.com" required />
        <div class="label-row"><label for="password">Password</label><a href="/forgot-password">Forgot password?</a></div>
        <input id="password" type="password" autocomplete="current-password" bind:value={password} placeholder="Enter your password" required />
        {#if error}<p class="form-error" role="alert">{error}</p>{/if}
        <button class="submit" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}<span aria-hidden="true">→</span></button>
      </form>
      <p class="switch">New to Bwalia? <a href="/register">Create a workspace</a></p>
    </div>
  </section>
</main>

<style>
  .auth-page { display: grid; min-height: 100vh; grid-template-columns: minmax(300px, .75fr) 1.25fr; background: #f5f6f2; }.auth-aside { display: flex; flex-direction: column; justify-content: space-between; background: #1c3235; padding: 34px 6vw; color: #eef4e8; }.brand { display: inline-flex; align-items: center; gap: 10px; color: #f1f5e9; font-size: 17px; font-weight: 500; letter-spacing: -.04em; text-decoration: none; }.brand strong { color: #b8d69d; }.brand-mark { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 9px; background: #b8d69d; color: #1c3235; font-size: 15px; font-weight: 700; letter-spacing: 0; }.aside-copy { max-width: 390px; }.eyebrow { color: #91b68a; font-size: 11px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }.aside-copy h1 { margin: 20px 0; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 58px); font-weight: 400; letter-spacing: -.06em; line-height: 1.02; }.aside-copy p:not(.eyebrow) { color: #b6c5bd; font-size: 14px; line-height: 1.7; }.aside-foot { color: #829c92; font-size: 11px; }.auth-panel { display: grid; place-items: center; padding: 30px; }.auth-card { width: min(100%, 390px); }.auth-card h2 { margin: 16px 0 8px; color: #1c3235; font-family: Georgia, serif; font-size: 38px; font-weight: 400; letter-spacing: -.055em; line-height: 1.05; }.intro { margin: 0 0 34px; color: #7d8985; font-size: 13px; }form label { display: block; margin: 18px 0 8px; color: #42524f; font-size: 11px; font-weight: 700; }.label-row { display: flex; align-items: center; justify-content: space-between; }.label-row label { margin-bottom: 8px; }.label-row a, .switch a { color: #5e8978; font-size: 11px; font-weight: 700; text-decoration: none; }input { width: 100%; box-sizing: border-box; border: 1px solid #dbe1d9; border-radius: 6px; outline: none; background: #fff; padding: 14px; color: #1c3235; font-size: 13px; transition: border-color .2s, box-shadow .2s; }input:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }input::placeholder { color: #a6afaa; }.form-error { margin: 14px 0; color: #a2544c; font-size: 12px; }.submit { display: flex; width: 100%; align-items: center; justify-content: space-between; margin-top: 26px; border: 0; border-radius: 6px; background: #1c3235; padding: 15px 18px; color: #f1f5e9; font-size: 13px; font-weight: 700; }.submit span { color: #b8d69d; font-size: 18px; }.submit:disabled { cursor: wait; opacity: .65; }.switch { margin-top: 27px; color: #8a9490; font-size: 11px; text-align: center; }@media (max-width: 700px) { .auth-page { display: block; }.auth-aside { min-height: 270px; padding: 24px 7vw; }.aside-copy { margin-top: 55px; }.aside-copy h1 { font-size: 38px; }.aside-copy p:not(.eyebrow), .aside-foot { display: none; }.auth-panel { padding: 55px 25px; } }
</style>
