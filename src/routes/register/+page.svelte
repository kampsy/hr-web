<script lang="ts">
  import { goto } from "$app/navigation";
  import { api } from "../../lib/api";

  let organisationName = $state("");
  let legalName = $state("");
  let firstName = $state("");
  let lastName = $state("");
  let email = $state("");
  let password = $state("");
  let error = $state("");
  let loading = $state(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    error = "";
    loading = true;
    try {
      await api.register({ organisation_name: organisationName, legal_name: legalName, first_name: firstName, last_name: lastName, email, password });
      await goto("/app");
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to create the workspace.";
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head><title>Create workspace | Hrvanta HR</title></svelte:head>

<main class="register-page">
  <nav><a class="brand" href="/"><span class="brand-mark">H</span><span>hrvanta <strong>hr</strong></span></a><span>Already have access? <a href="/login">Sign in</a></span></nav>
  <section class="register-wrap">
    <div class="register-intro"><p class="eyebrow">Start with the foundation</p><h1>Give your people operations a place to land.</h1><p>Set up your organisation workspace. You can add your departments, employees and policies next.</p></div>
    <form class="register-card" onsubmit={submit}>
      <div class="form-heading"><span>01</span><h2>Organisation details</h2></div>
      <label for="organisation">Workspace name</label><input id="organisation" bind:value={organisationName} placeholder="e.g. Hrvanta Logistics" required />
      <label for="legal">Legal name</label><input id="legal" bind:value={legalName} placeholder="Registered business name" required />
      <div class="form-heading second"><span>02</span><h2>Your account</h2></div>
      <div class="two-col"><div><label for="first-name">First name</label><input id="first-name" bind:value={firstName} required /></div><div><label for="last-name">Last name</label><input id="last-name" bind:value={lastName} required /></div></div>
      <label for="email">Work email</label><input id="email" type="email" autocomplete="email" bind:value={email} placeholder="you@company.com" required />
      <label for="password">Password <small>12 characters minimum</small></label><input id="password" type="password" autocomplete="new-password" bind:value={password} minlength="12" required />
      {#if error}<p class="form-error" role="alert">{error}</p>{/if}
      <button class="submit" type="submit" disabled={loading}>{loading ? "Creating workspace..." : "Create workspace"}<span aria-hidden="true">→</span></button>
      <p class="terms">By continuing, you agree to use Hrvanta responsibly for confidential workforce information.</p>
    </form>
  </section>
</main>

<style>
  .register-page { min-height: 100vh; background: #f5f6f2; }nav { display: flex; max-width: 1180px; align-items: center; justify-content: space-between; margin: auto; padding: 28px 5vw; color: #87918d; font-size: 11px; }nav a { color: #5e8978; font-weight: 700; text-decoration: none; }.brand { display: inline-flex; align-items: center; gap: 10px; color: #18232b; font-size: 17px; font-weight: 500; letter-spacing: -.04em; }.brand strong { color: #719587; }.brand-mark { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 9px; background: #1c3235; color: #e4f0d6; font-size: 15px; font-weight: 700; letter-spacing: 0; }.register-wrap { display: grid; grid-template-columns: .85fr 1fr; gap: 10vw; max-width: 1000px; margin: auto; padding: 75px 5vw; }.register-intro { padding-top: 20px; }.eyebrow { color: #719587; font-size: 11px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }.register-intro h1 { margin: 20px 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(42px, 5vw, 65px); font-weight: 400; letter-spacing: -.065em; line-height: 1; }.register-intro p:not(.eyebrow) { max-width: 330px; color: #7c8984; font-size: 14px; line-height: 1.7; }.register-card { border: 1px solid #e0e6de; border-radius: 12px; background: #fff; padding: 29px; box-shadow: 0 16px 35px #334b3c0b; }.form-heading { display: flex; align-items: baseline; gap: 12px; border-bottom: 1px solid #e9ede7; padding-bottom: 14px; }.form-heading span { color: #9bb38c; font-size: 10px; font-weight: 700; }.form-heading h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 20px; font-weight: 400; }.second { margin-top: 30px; }label { display: block; margin: 17px 0 8px; color: #42524f; font-size: 11px; font-weight: 700; }label small { margin-left: 5px; color: #9aa49f; font-weight: 400; }input { width: 100%; box-sizing: border-box; border: 1px solid #dbe1d9; border-radius: 6px; outline: none; background: #fff; padding: 13px; color: #1c3235; font-size: 13px; }input:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; }.form-error { color: #a2544c; font-size: 12px; }.submit { display: flex; width: 100%; align-items: center; justify-content: space-between; margin-top: 25px; border: 0; border-radius: 6px; background: #1c3235; padding: 15px 18px; color: #f1f5e9; font-size: 13px; font-weight: 700; }.submit span { color: #b8d69d; font-size: 18px; }.submit:disabled { opacity: .65; }.terms { margin: 17px 0 0; color: #9aa49f; font-size: 10px; line-height: 1.5; text-align: center; }@media (max-width: 760px) { .register-wrap { display: block; padding-top: 35px; }.register-intro { margin-bottom: 35px; }.two-col { gap: 9px; } }
</style>
