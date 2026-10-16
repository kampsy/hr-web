<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { api, type Department, type Employee, type EmployeeInput, type Position } from "../api";

  let { initial = null, submitLabel, cancelHref, onSave }: { initial?: EmployeeInput | null; submitLabel: string; cancelHref: string; onSave: (input: EmployeeInput) => Promise<void> } = $props();

  function emptyForm(): EmployeeInput {
    return { employee_number: "", first_name: "", last_name: "", email: "", phone: "", nrc_number: "", department_id: "", position_id: "", supervisor_id: "", employment_status: "active", legal_category: "formal_full_time", contract_type: "permanent", start_date: new Date().toISOString().slice(0, 10), basic_salary: "", employer_provides_accommodation: false, napsa_number: "", nhima_number: "", pension_arrangement: "", gratuity_arrangement: "" };
  }

  let form = $state<EmployeeInput>(untrack(() => initial ?? emptyForm()));
  let departments = $state<Department[]>([]);
  let positions = $state<Position[]>([]);
  let supervisors = $state<Employee[]>([]);
  let error = $state("");
  let loading = $state(false);

  const filteredPositions = $derived(form.department_id ? positions.filter((p) => p.department_id === form.department_id) : positions);

  onMount(async () => {
    try {
      const [dept, pos, emp] = await Promise.all([api.departments(), api.positions(), api.employees()]);
      departments = dept.departments ?? [];
      positions = pos.positions ?? [];
      supervisors = emp.employees ?? [];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load departments, positions and staff.";
    }
  });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    loading = true;
    error = "";
    try {
      await onSave({
        ...form,
        basic_salary: String(form.basic_salary),
        email: form.email || undefined,
        phone: form.phone || undefined,
        nrc_number: form.nrc_number || undefined,
        department_id: form.department_id || undefined,
        position_id: form.position_id || undefined,
        supervisor_id: form.supervisor_id || undefined,
        napsa_number: form.napsa_number || undefined,
        nhima_number: form.nhima_number || undefined,
        pension_arrangement: form.pension_arrangement || undefined,
        gratuity_arrangement: form.gratuity_arrangement || undefined
      });
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to save employee.";
    } finally {
      loading = false;
    }
  }
</script>

<form onsubmit={submit}><section class="form-section"><div class="section-label"><span>01</span><div><h2>Identity</h2><p>The employee's core record.</p></div></div><div class="fields two"><div><label for="number">Employee number</label><input id="number" bind:value={form.employee_number} placeholder="EMP-001" required /></div><div><label for="nrc">NRC / ID number <small>Restricted</small></label><input id="nrc" bind:value={form.nrc_number} placeholder="Optional" /></div><div><label for="first">First name</label><input id="first" bind:value={form.first_name} required /></div><div><label for="last">Last name</label><input id="last" bind:value={form.last_name} required /></div><div><label for="email">Work email</label><input id="email" type="email" bind:value={form.email} placeholder="Optional" /></div><div><label for="phone">Phone number</label><input id="phone" bind:value={form.phone} placeholder="Optional" /></div></div></section><section class="form-section"><div class="section-label"><span>02</span><div><h2>Employment</h2><p>Classification determines future rules.</p></div></div><div class="fields two"><div><label for="start">Start date</label><input id="start" type="date" bind:value={form.start_date} required /></div><div><label for="status">Employment status</label><select id="status" bind:value={form.employment_status}><option value="active">Active</option><option value="on_leave">On leave</option><option value="inactive">Inactive</option></select></div><div><label for="category">Legal category</label><select id="category" bind:value={form.legal_category}><option value="formal_full_time">Formal full-time</option><option value="formal_part_time">Formal part-time</option><option value="temporary">Temporary</option><option value="casual">Casual</option></select></div><div><label for="contract">Contract type</label><select id="contract" bind:value={form.contract_type}><option value="permanent">Permanent</option><option value="fixed_term">Fixed-term</option><option value="short_term">Short-term</option><option value="casual">Casual</option></select></div><div><label for="department">Department</label><select id="department" bind:value={form.department_id}><option value="">Not assigned</option>{#each departments as dept (dept.id)}<option value={dept.id}>{dept.name}</option>{/each}</select></div><div><label for="position">Position</label><select id="position" bind:value={form.position_id}><option value="">Not assigned</option>{#each filteredPositions as pos (pos.id)}<option value={pos.id}>{pos.title}</option>{/each}</select></div><div><label for="supervisor">Supervisor</label><select id="supervisor" bind:value={form.supervisor_id}><option value="">Not assigned</option>{#each supervisors as sup (sup.id)}<option value={sup.id}>{sup.first_name} {sup.last_name}</option>{/each}</select></div></div></section><section class="form-section"><div class="section-label"><span>03</span><div><h2>Compensation</h2><p>Current terms, ready for payroll later.</p></div></div><div class="fields two"><div><label for="salary">Basic monthly salary <small>Kwacha</small></label><div class="money-input"><span>K</span><input id="salary" type="number" min="0" step="0.01" bind:value={form.basic_salary} placeholder="0.00" required /></div></div><div class="check-field"><input id="accommodation" type="checkbox" bind:checked={form.employer_provides_accommodation} /><label for="accommodation">Employer provides accommodation</label></div><div><label for="napsa">NAPSA number</label><input id="napsa" bind:value={form.napsa_number} placeholder="Optional" /></div><div><label for="nhima">NHIMA number</label><input id="nhima" bind:value={form.nhima_number} placeholder="Optional" /></div></div></section>{#if error}<p class="form-error" role="alert">{error}</p>{/if}<div class="form-actions"><a href={cancelHref}>Cancel</a><button type="submit" disabled={loading}>{loading ? "Saving..." : submitLabel}<span>→</span></button></div></form>

<style>
  form { border: 1px solid #e0e6de; border-radius: 9px; background: #fff; }.form-section { display: grid; grid-template-columns: 185px 1fr; gap: 25px; border-bottom: 1px solid #edf0eb; padding: 27px; }.section-label { display: flex; gap: 11px; }.section-label > span { color: #9bb38c; font-size: 10px; font-weight: 700; }.section-label h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 21px; font-weight: 400; }.section-label p { margin: 7px 0; color: #9aa49f; font-size: 10px; line-height: 1.4; }.fields { display: grid; gap: 0 14px; }.fields.two { grid-template-columns: 1fr 1fr; }label { display: block; margin: 0 0 8px; color: #42524f; font-size: 10px; font-weight: 700; }label small { color: #9da8a1; font-weight: 400; }input, select { width: 100%; box-sizing: border-box; border: 1px solid #dbe1d9; border-radius: 5px; outline: 0; background: #fff; padding: 12px; color: #29413e; font-size: 12px; }input:focus, select:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }.fields > div { margin-bottom: 21px; }.money-input { display: flex; align-items: center; border: 1px solid #dbe1d9; border-radius: 5px; }.money-input:focus-within { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }.money-input span { padding-left: 12px; color: #719587; font-size: 12px; font-weight: 700; }.money-input input { border: 0; box-shadow: none; }.check-field { display: flex; align-items: center; gap: 9px; padding-top: 22px; }.check-field input { width: 15px; height: 15px; accent-color: #719587; }.check-field label { margin: 0; font-size: 11px; font-weight: 500; }.form-error { margin: 22px 27px 0; color: #a2544c; font-size: 11px; }.form-actions { display: flex; justify-content: flex-end; gap: 18px; padding: 21px 27px; }.form-actions a { align-self: center; color: #79958a; font-size: 11px; text-decoration: none; }.form-actions button { border: 0; border-radius: 5px; background: #1c3235; padding: 13px 16px; color: #f1f5e9; font-size: 11px; font-weight: 700; }.form-actions button span { margin-left: 22px; color: #b8d69d; font-size: 16px; }.form-actions button:disabled { opacity: .6; }@media (max-width: 700px) { .form-section { display: block; padding: 22px; }.section-label { margin-bottom: 25px; }.fields.two { grid-template-columns: 1fr; }.form-actions { padding: 18px 22px; } }
</style>