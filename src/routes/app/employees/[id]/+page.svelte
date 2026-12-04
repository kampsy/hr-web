<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { api, type Employee } from "../../../../lib/api";
  import { can } from "../../../../lib/stores/auth";
  import DocumentList from "../../../../lib/components/DocumentList.svelte";
  import DocumentUpload from "../../../../lib/components/DocumentUpload.svelte";

  let { params } = $props();
  let employee = $state<Employee | null>(null);
  let loading = $state(true);
  let error = $state("");
  let docKey = $state(0);
  let isPermanent = $derived((employee?.current_contract_type ?? employee?.contract_type) === "permanent");

  const minimumWageOrderLabels: Record<string, string> = {
    unassessed: "Unassessed",
    general_si_48_2023: "General Order — SI No. 48 of 2023",
    shop_si_50_2023: "Shop Order — SI No. 50 of 2023",
    domestic_si_49_2023: "Domestic Order — SI No. 49 of 2023",
    truck_bus_si_3_2025: "Truck and Bus Drivers — SI No. 3 of 2025",
    other_sector: "Other sector",
    not_covered: "Not covered"
  };

  const formatMinimumWageOrder = (order: string, reference: string) => {
    const label = minimumWageOrderLabels[order] ?? order.replaceAll("_", " ");
    return [label, reference].filter(Boolean).join(" — ") || "Not recorded";
  };

  const formatMinimumWageCategory = (category: string) => {
    if (category.startsWith("category_")) return `Category ${category.slice("category_".length).toUpperCase()}`;
    if (category.startsWith("grade_")) return `Grade ${category.slice("grade_".length).toUpperCase()}`;
    return category.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
  };

  const formatDate = (date: string) => new Intl.DateTimeFormat("en-ZM", { day: "numeric", month: "long", year: "numeric" }).format(new Date(date));

  onMount(async () => {
    try {
      employee = (await api.employee(params.id)).employee;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load this employee.";
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head><title>{employee ? `${employee.first_name} ${employee.last_name}` : "Employee"} | Hrvanta HR</title></svelte:head>

<div class="page-wrap">
  <a class="back-link" href="/app/employees">← Back to employees</a>
  {#if loading}
    <div class="loading"><span></span><p>Loading employee record...</p></div>
  {:else if error}
    <div class="error-banner" role="alert">{error}<button onclick={() => goto("/app/employees")}>Return to employees</button></div>
  {:else if employee}
    <header class="profile-header"><div class="profile-person"><span class="large-avatar">{employee.first_name.slice(0, 1)}{employee.last_name.slice(0, 1)}</span><div><p class="eyebrow">Employee record / {employee.employee_number}</p><h1>{employee.first_name} {employee.last_name}</h1><p>{employee.position_title || "Position not assigned"} · {employee.department_name || "Department not assigned"}</p></div></div><div class="profile-actions"><span class={`status ${employee.employment_status}`}>{employee.employment_status}</span>{#if can("employee.update")}<a class="edit-link" href={`/app/employees/${employee.id}/edit`}>Edit record</a>{/if}</div></header>
    <div class="profile-grid"><section class="panel"><div class="panel-heading"><div><p class="eyebrow">Identity</p><h2>Personal details</h2></div><span>01</span></div><dl><div><dt>Full name</dt><dd>{employee.first_name} {employee.last_name}</dd></div><div><dt>Employee number</dt><dd>{employee.employee_number}</dd></div><div><dt>Work email</dt><dd>{employee.email || "Not provided"}</dd></div><div><dt>Phone number</dt><dd>{employee.phone || "Not provided"}</dd></div><div><dt>NRC / ID number</dt><dd>{employee.nrc_number || "Not provided"}</dd></div></dl></section><section class="panel"><div class="panel-heading"><div><p class="eyebrow">Employment</p><h2>Current arrangement</h2></div><span>02</span></div><dl><div><dt>Employment start date</dt><dd>{formatDate(employee.start_date)}</dd></div>{#if employee.current_contract_start_date}<div><dt>Current contract start</dt><dd>{formatDate(employee.current_contract_start_date)}</dd></div>{/if}<div><dt>Employment end date</dt><dd>{employee.employment_end_date ? formatDate(employee.employment_end_date) : isPermanent ? "No scheduled end date" : "End date not recorded"}</dd></div><div><dt>Legal category</dt><dd class="capitalize">{employee.legal_category.replaceAll("_", " ")}</dd></div><div><dt>Contract type</dt><dd class="capitalize">{(employee.current_contract_type ?? employee.contract_type).replaceAll("_", " ")}</dd></div><div><dt>Minimum wage order</dt><dd>{formatMinimumWageOrder(employee.minimum_wage_order, employee.minimum_wage_order_reference)}</dd></div><div><dt>Minimum wage category</dt><dd>{employee.minimum_wage_category ? formatMinimumWageCategory(employee.minimum_wage_category) : "Not recorded"}</dd></div>{#if employee.minimum_wage_order === "truck_bus_si_3_2025"}<div><dt>Public-service vehicle (PSV) driver</dt><dd>{employee.public_service_vehicle ? "Yes" : "No"}</dd></div>{/if}<div><dt>Unionised</dt><dd>{employee.unionised ? "Yes" : "No"}</dd></div>{#if employee.minimum_wage_exemption_reason}<div><dt>Exemption reason</dt><dd>{employee.minimum_wage_exemption_reason}</dd></div>{/if}<div><dt>Supervisor</dt><dd>{employee.supervisor_name || "Not assigned"}</dd></div></dl></section><section class="panel"><div class="panel-heading"><div><p class="eyebrow">Compensation</p><h2>Current terms</h2></div><span>03</span></div><dl><div><dt>Basic monthly salary</dt><dd class="salary">K {employee.basic_salary}</dd></div><div><dt>Accommodation</dt><dd>{employee.employer_provides_accommodation ? "Employer provided" : "Not provided"}</dd></div><div><dt>NAPSA registration</dt><dd>{employee.napsa_number || "Not provided"}</dd></div><div><dt>NHIMA registration</dt><dd>{employee.nhima_number || "Not provided"}</dd></div></dl></section><section class="panel attention-panel"><div class="panel-heading"><div><p class="eyebrow">Record health</p><h2>Next additions</h2></div><span>04</span></div><div class="next-item"><span>→</span><div><b>Contract details</b><small>Add the agreement dates and terms when ready.</small></div></div><div class="next-item"><span>→</span><div><b>Employee documents</b><small>Store identification and employment documents securely.</small></div></div><div class="next-item"><span>→</span><div><b>Probation</b><small>Set a decision date to prevent silent expiry.</small></div></div></section></div>
    <section class="panel documents-panel"><div class="panel-heading"><div><p class="eyebrow">Documents</p><h2>Employee documents</h2></div><DocumentUpload employeeId={employee.id} onUploaded={() => docKey++} /></div>{#key docKey}<DocumentList employeeId={employee.id} />{/key}</section>
  {/if}
</div>

<style>
  .page-wrap { max-width: 1050px; margin: auto; padding: 42px clamp(22px, 5vw, 68px) 80px; }.back-link { color: #79958a; font-size: 11px; text-decoration: none; }.profile-header { display: flex; align-items: end; justify-content: space-between; margin: 47px 0 37px; }.profile-person { display: flex; align-items: center; gap: 16px; }.large-avatar { display: grid; width: 66px; height: 66px; place-items: center; border-radius: 18px; background: #dfeacb; color: #5b806b; font-family: Georgia, serif; font-size: 21px; }.eyebrow { margin: 0 0 8px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }.profile-header h1 { margin: 0; color: #1c3235; font-family: Georgia, serif; font-size: clamp(38px, 4vw, 54px); font-weight: 400; letter-spacing: -.06em; }.profile-person p:last-child { margin: 8px 0 0; color: #84908c; font-size: 12px; text-transform: capitalize; }.status { border-radius: 20px; background: #e5f0df; padding: 7px 10px; color: #65866e; font-size: 9px; text-transform: capitalize; }.status.inactive { background: #f0e8e5; color: #a07067; }.profile-actions { display: flex; align-items: center; gap: 12px; }.edit-link { border: 1px solid #dbe1d9; border-radius: 5px; background: #fff; padding: 9px 13px; color: #29413e; font-size: 11px; font-weight: 700; text-decoration: none; }.edit-link:hover { border-color: #719587; color: #719587; }.profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; }.panel { border: 1px solid #e0e6de; border-radius: 8px; background: #fff; padding: 22px; }.panel-heading { display: flex; align-items: start; justify-content: space-between; border-bottom: 1px solid #edf0eb; padding-bottom: 16px; }.panel-heading h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 22px; font-weight: 400; letter-spacing: -.04em; }.panel-heading > span { color: #a0b695; font-size: 10px; font-weight: 700; }dl { margin: 4px 0 0; }dl > div { display: flex; align-items: baseline; justify-content: space-between; gap: 15px; border-bottom: 1px solid #f0f2ee; padding: 13px 0; }dl > div:last-child { border-bottom: 0; }dt { color: #9aa49f; font-size: 10px; }dd { margin: 0; color: #465753; font-size: 10px; text-align: right; }.capitalize { text-transform: capitalize; }.salary { color: #5f8975; font-family: Georgia, serif; font-size: 17px; }.attention-panel { background: #1c3235; }.attention-panel .eyebrow { color: #91b68a; }.attention-panel h2 { color: #eff5e9; }.next-item { display: flex; gap: 11px; border-bottom: 1px solid #ffffff18; padding: 14px 0; }.next-item:last-child { border-bottom: 0; }.next-item > span { color: #b8d69d; }.next-item b, .next-item small { display: block; }.next-item b { color: #d4e1d6; font-size: 10px; }.next-item small { margin-top: 5px; color: #819a90; font-size: 9px; line-height: 1.4; }.loading { display: grid; min-height: 350px; place-items: center; align-content: center; color: #8d9993; font-size: 11px; }.loading span { width: 20px; height: 20px; border: 2px solid #dce7d5; border-top-color: #70937b; border-radius: 50%; animation: spin .8s linear infinite; }@keyframes spin { to { transform: rotate(360deg); } }.error-banner { margin-top: 45px; border-radius: 5px; background: #f8e6e1; padding: 14px; color: #a2544c; font-size: 11px; }.error-banner button { display: block; margin-top: 13px; border: 0; border-radius: 4px; background: #1c3235; padding: 9px 12px; color: #fff; font-size: 10px; }@media (max-width: 680px) { .profile-header { display: block; }.profile-actions { margin-top: 20px; }.profile-grid { grid-template-columns: 1fr; }.profile-person { align-items: flex-start; }.large-avatar { width: 54px; height: 54px; flex: 0 0 54px; border-radius: 14px; } }
</style>
