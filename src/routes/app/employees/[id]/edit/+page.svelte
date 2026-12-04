<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import EmployeeForm from "../../../../../lib/components/EmployeeForm.svelte";
  import { api, type Employee, type EmployeeInput } from "../../../../../lib/api";

  let { params } = $props();
  let employee = $state<Employee | null>(null);
  let loading = $state(true);
  let error = $state("");

  onMount(async () => {
    try {
      employee = (await api.employee(params.id)).employee;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load this employee.";
    } finally {
      loading = false;
    }
  });

  function toInput(emp: Employee): EmployeeInput {
    return {
      employee_number: emp.employee_number,
      first_name: emp.first_name,
      last_name: emp.last_name,
      email: emp.email ?? "",
      phone: emp.phone ?? "",
      nrc_number: emp.nrc_number ?? "",
      department_id: emp.department_id ?? "",
      position_id: emp.position_id ?? "",
      supervisor_id: emp.supervisor_id ?? "",
      employment_status: emp.employment_status,
      legal_category: emp.legal_category,
      contract_type: emp.contract_type,
      start_date: emp.start_date,
      minimum_wage_order: emp.minimum_wage_order,
      minimum_wage_category: emp.minimum_wage_category,
      minimum_wage_order_reference: emp.minimum_wage_order_reference,
      minimum_wage_exemption_reason: emp.minimum_wage_exemption_reason,
      unionised: emp.unionised,
      public_service_vehicle: emp.public_service_vehicle,
      gratuity_eligibility: emp.gratuity_eligibility,
      resides_more_than_3km: emp.resides_more_than_3km,
      employer_provides_transport: emp.employer_provides_transport,
      employer_provides_meals: emp.employer_provides_meals,
      basic_salary: emp.basic_salary,
      employer_provides_accommodation: emp.employer_provides_accommodation,
      napsa_number: emp.napsa_number ?? "",
      nhima_number: emp.nhima_number ?? "",
      pension_arrangement: emp.pension_arrangement ?? "",
      gratuity_arrangement: emp.gratuity_arrangement ?? ""
    };
  }

  async function save(input: EmployeeInput) {
    await api.updateEmployee(params.id, input);
    await goto(`/app/employees/${params.id}`);
  }
</script>

<svelte:head><title>{employee ? `Edit ${employee.first_name} ${employee.last_name}` : "Edit employee"} | Hrvanta HR</title></svelte:head>

<div class="page-wrap"><a class="back-link" href={employee ? `/app/employees/${employee.id}` : "/app/employees"}>← Back to employee</a><div class="form-intro"><p class="eyebrow">Employee record / Edit</p><h1>Edit employee.</h1><p>Keep the record current. Every change is captured in the audit trail.</p></div>{#if loading}<p class="loading-note">Loading employee record...</p>{:else if error}<p class="error-note" role="alert">{error}</p>{:else if employee}<EmployeeForm initial={toInput(employee)} submitLabel="Save changes" cancelHref={`/app/employees/${employee.id}`} onSave={save} />{/if}</div>

<style>
  .page-wrap { max-width: 940px; margin: auto; padding: 42px clamp(22px, 5vw, 68px) 80px; }.back-link { color: #79958a; font-size: 11px; text-decoration: none; }.form-intro { margin: 45px 0 38px; }.eyebrow { margin: 0 0 9px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }.form-intro h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(42px, 5vw, 64px); font-weight: 400; letter-spacing: -.065em; }.form-intro p:last-child { max-width: 430px; margin: 13px 0 0; color: #84908c; font-size: 13px; line-height: 1.6; }.loading-note, .error-note { margin-top: 20px; color: #84908c; font-size: 12px; }.error-note { color: #a2544c; }
</style>
