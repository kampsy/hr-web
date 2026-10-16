import { env } from "$app/env/public";

const apiBase = env.PUBLIC_API_URL || "http://localhost:1323/api/v1";

export type User = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  organisation_id: string;
  organisation_name: string;
  role: string;
  permissions: string[];
};

export type Member = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  employee_id: string | null;
};

export type DashboardCard = {
  label: string;
  value: number;
  tone: "blue" | "amber" | "violet" | "green";
  detail: string;
};

export type DashboardSummary = {
  cards: DashboardCard[];
  attention: { title: string; description: string; status: string }[];
};

export type Employee = {
  id: string;
  employee_number: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  nrc_number: string | null;
  department_id: string | null;
  department_name: string | null;
  position_id: string | null;
  position_title: string | null;
  supervisor_id: string | null;
  supervisor_name: string | null;
  employment_status: string;
  legal_category: string;
  contract_type: string;
  start_date: string;
  basic_salary: string;
  employer_provides_accommodation: boolean;
  napsa_number: string | null;
  nhima_number: string | null;
  pension_arrangement: string | null;
  gratuity_arrangement: string | null;
};

export type EmployeeInput = {
  employee_number: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  nrc_number?: string;
  department_id?: string;
  position_id?: string;
  supervisor_id?: string;
  employment_status: string;
  legal_category: string;
  contract_type: string;
  start_date: string;
  basic_salary: string;
  employer_provides_accommodation: boolean;
  napsa_number?: string;
  nhima_number?: string;
  pension_arrangement?: string;
  gratuity_arrangement?: string;
};

export type Department = {
  id: string;
  name: string;
  description: string | null;
  position_count: number;
};

export type Position = {
  id: string;
  title: string;
  department_id: string | null;
  department_name: string | null;
  description: string | null;
};

export type Contract = {
  id: string;
  employee_id: string;
  employee_name: string;
  employee_number: string;
  contract_type: string;
  status: string;
  start_date: string;
  end_date: string | null;
  basic_salary: string;
  allowances: Record<string, unknown>;
  terms: string;
  decision: string;
  decision_reason: string | null;
  days_remaining: number | null;
};

export type ContractInput = {
  employee_id: string;
  contract_type: string;
  status: string;
  start_date: string;
  end_date: string;
  basic_salary: string;
  allowances: Record<string, unknown>;
  terms: string;
};

export type Probation = {
  id: string;
  employee_id: string;
  employee_name: string;
  employee_number: string;
  supervisor_id: string | null;
  supervisor_name: string | null;
  start_date: string;
  end_date: string;
  duration_months: number;
  status: string;
  assessment: string;
  decision: string;
  decision_reason: string | null;
  days_remaining: number;
};

export type ProbationInput = {
  employee_id: string;
  supervisor_id: string;
  start_date: string;
  end_date: string;
  duration_months: number;
  assessment: string;
};

export type LeaveRequest = {
  id: string;
  organisation_id: string;
  employee_id: string;
  employee_name: string;
  employee_number: string;
  kind: string;
  subtype: string | null;
  from_date: string;
  to_date: string;
  days: number;
  reason: string | null;
  status: string;
  requested_by: string;
  decided_by: string | null;
  decided_at: string | null;
  decision_reason: string | null;
  created_at: string;
};

export type LeaveBalance = {
  employee_id: string;
  year: number;
  opening: number;
  accrued: number;
  taken: number;
  closing: number;
};

export type Document = {
  id: string;
  organisation_id: string;
  owner_user_id: string;
  employee_id: string | null;
  contract_id: string | null;
  kind: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
};

export type StatutoryRule = {
  id: string;
  organisation_id: string;
  kind: string;
  effective_from: string;
  effective_to: string | null;
  payload: Record<string, unknown>;
  source: string;
  source_url: string | null;
  approved_by: string | null;
  approved_at: string | null;
  created_by: string;
  created_at: string;
};

export type AuditEvent = {
  action: string;
  entity_type: string;
  entity_id: string;
  actor: string;
  created_at: string;
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init.headers },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || "Something went wrong. Please try again.");
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  login: (input: { email: string; password: string }) =>
    request<{ user: User }>("/auth/login", { method: "POST", body: JSON.stringify(input) }),
  register: (input: {
    organisation_name: string;
    legal_name: string;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
  }) => request<{ user: User }>("/auth/register", { method: "POST", body: JSON.stringify(input) }),
  me: () => request<{ user: User }>("/auth/me"),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  dashboard: () => request<DashboardSummary>("/dashboard/summary"),
  employees: (search = "") =>
    request<{ employees: Employee[] }>(
      `/employees${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    ),
  employee: (id: string) => request<{ employee: Employee }>(`/employees/${id}`),
  myEmployee: () => request<{ employees: Employee[] }>("/employees/me"),
  createEmployee: (input: EmployeeInput) =>
    request<{ employee: Employee }>("/employees", { method: "POST", body: JSON.stringify(input) }),
  updateEmployee: (id: string, input: EmployeeInput) =>
    request<{ employee: Employee }>(`/employees/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  departments: () => request<{ departments: Department[] }>("/departments"),
  createDepartment: (input: { name: string; description?: string }) =>
    request<{ department: Department }>("/departments", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  positions: (departmentId?: string) =>
    request<{ positions: Position[] }>(
      `/positions${departmentId ? `?department_id=${encodeURIComponent(departmentId)}` : ""}`,
    ),
  createPosition: (input: { title: string; department_id?: string; description?: string }) =>
    request<{ position: Position }>("/positions", { method: "POST", body: JSON.stringify(input) }),
  members: () => request<{ members: Member[] }>("/members"),
  member: (id: string) => request<{ member: Member }>(`/members/${id}`),
  createMember: (input: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    role: string;
  }) => request<{ member: Member }>("/members", { method: "POST", body: JSON.stringify(input) }),
  updateMemberRole: (id: string, role: string) =>
    request<{ member: Member }>(`/members/${id}`, {
      method: "PUT",
      body: JSON.stringify({ role }),
    }),
  linkMember: (id: string, employeeId: string) =>
    request<{ member: Member }>(`/members/${id}/employee`, {
      method: "PUT",
      body: JSON.stringify({ employee_id: employeeId }),
    }),
  deleteMember: (id: string) => request<void>(`/members/${id}`, { method: "DELETE" }),
  documents: (employeeId?: string) =>
    request<{ documents: Document[] }>(
      `/documents${employeeId ? `?employee_id=${encodeURIComponent(employeeId)}` : ""}`,
    ),
  createDocument: (input: {
    employee_id?: string;
    contract_id?: string;
    kind?: string;
    filename: string;
    content_type: string;
  }) =>
    request<{ document: Document; upload_url?: string }>(`/documents`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  documentUrl: (id: string) => request<{ url: string }>(`/documents/${id}/url`),
  uploadDocumentContent: async (id: string, file: File) => {
    const res = await fetch(`${apiBase}/documents/${id}/content`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file,
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { message?: string } | null;
      throw new Error(body?.message || "Upload failed.");
    }
  },
  downloadDocument: async (id: string): Promise<Blob> => {
    const res = await fetch(`${apiBase}/documents/${id}/content`, { credentials: "include" });
    if (!res.ok) throw new Error("Unable to download document.");
    return res.blob();
  },
  deleteDocument: (id: string) => request<void>(`/documents/${id}`, { method: "DELETE" }),
  leaveRequests: (status?: string, kind?: string) => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (kind) p.set("kind", kind);
    const qs = p.toString() ? `?${p.toString()}` : "";
    return request<{ requests: LeaveRequest[] }>(`/leave/requests${qs}`);
  },
  leaveRequest: (id: string) => request<{ request: LeaveRequest }>(`/leave/requests/${id}`),
  createLeaveRequest: (input: {
    employee_id: string;
    kind: string;
    subtype?: string;
    from_date: string;
    to_date: string;
    reason?: string;
  }) =>
    request<{ request: LeaveRequest }>(`/leave/requests`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  decideLeaveRequest: (id: string, decision: string, reason: string) =>
    request<{ request: LeaveRequest }>(`/leave/requests/${id}/decision`, {
      method: "POST",
      body: JSON.stringify({ decision, reason }),
    }),
  leaveBalances: (employeeId?: string, year?: number) => {
    const p = new URLSearchParams();
    if (employeeId) p.set("employee_id", employeeId);
    if (year) p.set("year", String(year));
    const qs = p.toString() ? `?${p.toString()}` : "";
    return request<{ balances: LeaveBalance[] }>(`/leave/balances${qs}`);
  },
  statutoryRules: (kind?: string, asOf?: string) => {
    const p = new URLSearchParams();
    if (kind) p.set("kind", kind);
    if (asOf) p.set("as_of", asOf);
    const qs = p.toString() ? `?${p.toString()}` : "";
    return request<{ rules: StatutoryRule[] }>(`/statutory-rules${qs}`);
  },
  statutoryRule: (id: string) => request<{ rule: StatutoryRule }>(`/statutory-rules/${id}`),
  createStatutoryRule: (input: {
    kind: string;
    effective_from: string;
    effective_to?: string;
    payload: Record<string, unknown>;
    source: string;
    source_url?: string;
  }) =>
    request<{ rule: StatutoryRule }>(`/statutory-rules`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  contracts: (expiring = false) =>
    request<{ contracts: Contract[] }>(`/contracts${expiring ? "/expiring" : ""}`),
  contract: (id: string) => request<{ contract: Contract }>(`/contracts/${id}`),
  createContract: (input: ContractInput) =>
    request<{ contract: Contract }>("/contracts", { method: "POST", body: JSON.stringify(input) }),
  decideContract: (id: string, decision: string, reason: string) =>
    request<{ contract: Contract }>(`/contracts/${id}/decision`, {
      method: "POST",
      body: JSON.stringify({ decision, reason }),
    }),
  probation: (actionRequired = false) =>
    request<{ probation: Probation[] }>(`/probation${actionRequired ? "/action-required" : ""}`),
  probationPeriod: (id: string) => request<{ probation: Probation }>(`/probation/${id}`),
  createProbation: (input: ProbationInput) =>
    request<{ probation: Probation }>("/probation", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  decideProbation: (id: string, decision: string, reason: string) =>
    request<{ probation: Probation }>(`/probation/${id}/decision`, {
      method: "POST",
      body: JSON.stringify({ decision, reason }),
    }),
  auditEvents: async () => {
    const response = await request<{ events: AuditEvent[] | null }>("/audit-events");
    return { events: response.events ?? [] };
  },
};
