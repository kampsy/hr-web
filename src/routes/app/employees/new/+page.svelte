<script lang="ts">
  import { goto } from "$app/navigation";
  import EmployeeForm from "../../../../lib/components/EmployeeForm.svelte";
  import { api, type EmployeeInput } from "../../../../lib/api";

  async function save(input: EmployeeInput) {
    await api.createEmployee(input);
    await goto("/app/employees");
  }
</script>

<svelte:head><title>Add employee | Hrvanta HR</title></svelte:head>

<div class="page-wrap"><a class="back-link" href="/app/employees">← Back to employees</a><div class="form-intro"><p class="eyebrow">Employee record / New</p><h1>Add an employee.</h1><p>Start with the facts your HR workspace can build on. You can add documents and agreements as the record develops.</p></div><EmployeeForm submitLabel="Create employee" cancelHref="/app/employees" onSave={save} /></div>

<style>
  .page-wrap { max-width: 940px; margin: auto; padding: 42px clamp(22px, 5vw, 68px) 80px; }.back-link { color: #79958a; font-size: 11px; text-decoration: none; }.form-intro { margin: 45px 0 38px; }.eyebrow { margin: 0 0 9px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }.form-intro h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(42px, 5vw, 64px); font-weight: 400; letter-spacing: -.065em; }.form-intro p:last-child { max-width: 430px; margin: 13px 0 0; color: #84908c; font-size: 13px; line-height: 1.6; }
</style>