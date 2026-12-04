# HR Web Test Scenarios

## Test Setup

- Start the backend with PostgreSQL running.
- Start the frontend at `http://localhost:3101`.
- Use a test organisation and non-production user account.
- Record the employee numbers created during testing.

## Authentication

- [ ] Register a new organisation and administrator account.
- [ ] Sign in with valid credentials.
- [ ] Reject an incorrect password.
- [ ] Log out successfully.
- [ ] Confirm `/app/employees` redirects to `/login` after logout.
- [ ] Sign back in and confirm the workspace loads.
- [ ] Refresh the browser while authenticated.
- [ ] Close and reopen the browser and verify the expected session behavior.

## Employee Creation

- [ ] Create an employee with only required fields.
- [ ] Create an employee with email, phone, NRC, NAPSA, and NHIMA values.
- [ ] Create an employee with a department, position, and supervisor assigned.
- [ ] Confirm the position dropdown filters to the selected department.
- [ ] Confirm department, position, and supervisor selections display as resolved names on the profile.
- [ ] Create an employee leaving department, position, and supervisor unassigned.
- [ ] Confirm the unassigned values display as `Not assigned` on the profile.
- [ ] Reject a department, position, or supervisor id from another organisation.
- [ ] Create an employee with accommodation provided.
- [ ] Create a permanent employee.
- [ ] Create a fixed-term employee.
- [ ] Create a temporary employee category.
- [ ] Assign a General Order SI 48/2023 wage category and reject salary below its effective monthly basic-pay floor.
- [ ] Assign a Shop Workers SI 50/2023 category and reject salary below its effective floor.
- [ ] Assign a domestic-worker SI 49/2023 floor.
- [ ] Assign a covered public-service bus/truck driver under SI 3/2025; verify the rate and reject the special order for unionised or non-PSV employees.
- [ ] Record an alternative sector order reference or an exemption reason; verify an unassessed classification is visibly identified.
- [ ] Create an internship and confirm its scheduled end date is required and displayed.
- [ ] Create a permanent contract with no scheduled end date; terminate it and confirm the actual termination date is displayed.
- [ ] Confirm fixed-term/casual/short-term contract end dates appear in the employee directory and profile.
- [ ] Reject a duplicate employee number.
- [ ] Reject an empty employee number.
- [ ] Reject an empty first name.
- [ ] Reject an empty last name.
- [ ] Reject an empty start date.
- [ ] Reject an empty basic salary.
- [ ] Reject a malformed start date submitted directly to the API.
- [ ] Reject a negative salary.
- [ ] Reject a non-numeric salary submitted directly to the API.
- [ ] Confirm a successful creation returns to the employee directory.

## Employee Directory

- [ ] Confirm newly created employees appear in the directory.
- [ ] Search by first name.
- [ ] Search by last name.
- [ ] Search by employee number.
- [ ] Search for a value with no matches.
- [ ] Confirm the empty state is displayed when no employees exist.
- [ ] Confirm employee count updates after creation.
- [ ] Open an employee profile from the directory.
- [ ] Confirm identity details display correctly.
- [ ] Confirm employment details display correctly.
- [ ] Confirm salary and statutory details display correctly.
- [ ] Confirm missing optional values display as `Not provided` or `Not assigned`.
- [ ] Test the employee directory on a narrow/mobile viewport.
- [ ] Test the employee profile on a narrow/mobile viewport.

## Employee Edit

- [ ] Open an employee profile and confirm an `Edit record` button is shown.
- [ ] Click `Edit record` and confirm `/app/employees/[id]/edit` opens.
- [ ] Confirm the edit form is pre-filled with the employee's current values, including department, position, and supervisor.
- [ ] Change a field and save; confirm the profile reflects the change.
- [ ] Change the department/position/supervisor assignments and confirm they persist.
- [ ] Confirm the employee number, names, start date, and basic salary remain required on edit.
- [ ] Confirm a malformed date or non-numeric salary submitted directly to the API is rejected.
- [ ] Cancel the edit and confirm no changes are applied.
- [ ] Confirm a successful edit creates an `employee.updated` audit event with old and new values.
- [ ] Test the employee edit page on a narrow/mobile viewport.

## Reference Data

- [ ] Open `/app/settings` and confirm the Departments and Positions panels render.
- [ ] Confirm a brand-new organisation shows empty states for both panels.
- [ ] Add a department with a name only and confirm it appears in the list.
- [ ] Add a department with a name and description and confirm the description displays.
- [ ] Reject an empty department name.
- [ ] Reject a duplicate department name and confirm a friendly error message.
- [ ] Confirm the department position count updates as positions are added.
- [ ] Add a position with a title only and confirm it shows `No department`.
- [ ] Add a position linked to a department and confirm the department name displays.
- [ ] Reject an empty position title.
- [ ] Reject a duplicate position title.
- [ ] Reject a position whose department belongs to another organisation.
- [ ] Confirm `GET /positions?department_id=<id>` returns only that department's positions.
- [ ] Confirm department and position creation create `department.created` and `position.created` audit events.
- [ ] Test the settings page on a narrow/mobile viewport.

## Contract Management

- [ ] Open the contracts directory.
- [ ] Create a fixed-term contract for an existing employee.
- [ ] Create an open-ended contract without an end date.
- [ ] Reject a contract without an employee.
- [ ] Reject a contract without a start date.
- [ ] Reject a contract whose end date is before its start date.
- [ ] Reject a contract with a non-numeric salary submitted directly to the API.
- [ ] Confirm the contract appears in the directory.
- [ ] Open the contract profile.
- [ ] Confirm employee name and employee number are shown.
- [ ] Confirm start date, end date, salary, terms, and status are shown.
- [ ] Confirm an expiring contract shows the days remaining.
- [ ] Filter to contracts expiring within 60 days.
- [ ] Confirm a pending expiring contract appears in the review list.
- [ ] Select `Review later` and confirm the decision is recorded.
- [ ] Select `Renew contract` and confirm the decision is recorded.
- [ ] Select `Terminate` and confirm the contract status becomes terminated.
- [ ] Confirm contract decisions create audit events.
- [ ] Confirm the dashboard contract count reflects pending contracts expiring within 60 days.
- [ ] Test the contract directory and profile on a narrow/mobile viewport.

## Probation Management

- [ ] Open the probation directory.
- [ ] Create a probation period for an existing employee.
- [ ] Assign a supervisor.
- [ ] Create a probation period without a supervisor.
- [ ] Reject a probation period without an employee.
- [ ] Reject a probation period without a start date.
- [ ] Reject a probation period without an end date.
- [ ] Reject an end date before the start date.
- [ ] Confirm the probation record appears in the directory.
- [ ] Open the probation profile.
- [ ] Confirm employee, supervisor, start date, review date, duration, and assessment display correctly.
- [ ] Filter to probation periods requiring action.
- [ ] Confirm a pending period within 60 days appears in the action-required list.
- [ ] Select `Confirm employee` and verify the decision is recorded.
- [ ] Select `Extend / review` and verify the decision is recorded.
- [ ] Select `Terminate` and verify the decision is recorded.
- [ ] Confirm probation decisions create audit events.
- [ ] Confirm the dashboard probation count reflects pending periods within 60 days.
- [ ] Test the probation directory and profile on a narrow/mobile viewport.

## Security and Organisation Isolation

- [ ] Confirm unauthenticated users cannot access employee APIs.
- [ ] Confirm unauthenticated users cannot access employee pages after logout.
- [ ] Create a second organisation and user.
- [ ] Confirm the second organisation cannot see the first organisation's employees.
- [ ] Confirm employee profile access is organisation-scoped.
- [ ] Confirm sensitive NRC and salary fields are not exposed to unauthorised roles.
- [ ] Confirm every API response's `me()` payload includes a `permissions` array.
- [ ] Confirm members of one organisation are never returned by `/members` to a member of another organisation.
- [ ] Confirm an employee-role member in organisation A cannot view or mutate anything belonging to organisation B.

## Roles & Permissions

- [ ] Confirm `super_administrator` and `employer_director` can view, create, update, and decide across all modules.
- [ ] Confirm `hr_manager` can create/update employees, contracts, probation, and reference data, and view the audit trail.
- [ ] Confirm `hr_manager` receives a 403 on `POST /members` and `PUT /members/:userID`.
- [ ] Confirm `payroll_officer` can view/run payroll but cannot approve or lock; `supervisor` and `employee` remain view-only outside self-service.
- [ ] Confirm a view-only role receives a 403 when creating an employee, contract, probation period, department, or position.
- [ ] Confirm a view-only role receives a 403 when recording a contract or probation decision.
- [ ] Confirm a view-only role receives a 403 on the audit trail API.
- [ ] Confirm the audit trail link is hidden in the sidebar for roles without `audit.view`.
- [ ] Confirm `Add employee`, `Add contract`, `Add probation`, and reference-data add forms are hidden for view-only roles.
- [ ] Confirm decision buttons on contract and probation profiles are hidden for roles without `*.decide`.
- [ ] Confirm `Edit record` is hidden for roles without `employee.update`.
- [ ] Confirm payroll create/calculate controls require `payroll.run`, approve requires `payroll.approve`, and lock requires `payroll.lock`.

## Team Members (directory)

- [ ] Open `/app/members` as `super_administrator` and confirm the table shows all members with `Member`, `Role`, and `Linked record` columns.
- [ ] Confirm rows are links and open `/app/members/[id]` when clicked.
- [ ] Confirm the current user's own row is a plain row with no inline controls.
- [ ] Confirm search filters members by name or email without a round-trip.
- [ ] Confirm the record count updates as the search filters.
- [ ] Confirm `Add member` navigates to `/app/members/new` and is hidden for roles without `member.create`.
- [ ] Confirm a member from another organisation is never returned.
- [ ] Confirm the Team members link is hidden in the sidebar for roles without `member.view`.
- [ ] Test the members directory on a narrow/mobile viewport.

## Add Member (`/app/members/new`)

- [ ] Open `/app/members/new` as `super_administrator` and confirm the form renders with First name, Last name, Work email, Password, and Role.
- [ ] Confirm a view-only role sees the access-denied state instead of the form.
- [ ] Create a member; confirm navigation lands on `/app/members/[id]` and the profile renders.
- [ ] Confirm the new member can sign in with the supplied credentials.
- [ ] Confirm the new member's permissions match the selected role immediately.
- [ ] Confirm a duplicate member email is rejected.
- [ ] Confirm a password shorter than 12 characters is rejected.
- [ ] Confirm member creation records a `member.created` audit event with actor and organisation.
- [ ] Confirm the email field is read-only when the form is used for editing.

## Member Profile (`/app/members/[id]`)

- [ ] Open a member profile and confirm the header shows avatar, name, email, and role pill.
- [ ] Confirm `GET /members/:userID` is organisation-scoped (unknown or other-org id returns 404 "member not found in this organisation").
- [ ] Confirm the `Change role` button opens a modal with a from/to preview and that `Confirm change` is disabled until a different role is selected.
- [ ] Confirm cancelling the role modal makes no change and records no audit event.
- [ ] Confirm confirming a role change records a `member.role_changed` audit event and updates the profile.
- [ ] Confirm `Link record` opens a modal listing employees; linking shows the record in the panel and records `member.employee_linked`.
- [ ] Confirm choosing `No record` unlinks; the panel returns to "No employee record linked yet".
- [ ] Confirm `Change link` warns that the previous link is cleared.
- [ ] Confirm an admin cannot link a member to an employee from another organisation.
- [ ] Confirm self-view (`/app/members/<own-id>`) hides `Change role`, `Link record`, and `Remove` buttons.
- [ ] Confirm a view-only role sees the profile but none of the mutation buttons.

## Member Removal (typed-email confirmation)

- [ ] Open a member profile and confirm `Remove from organisation` shows in the danger zone (not for yourself).
- [ ] Open the removal modal and confirm `Confirm` is disabled until the member's email is typed exactly (case-insensitive, trimmed).
- [ ] Confirm a wrong email keeps the button disabled and shows the mismatch helper.
- [ ] Remove a member and confirm navigation returns to `/app/members` and the member is gone from the list.
- [ ] Confirm the removed member can no longer access the workspace (`/auth/me` returns 401).
- [ ] Confirm removing a member clears their employee-record link.
- [ ] Confirm removal records a `member.removed` audit event with the member and role.
- [ ] Confirm a non-admin role cannot remove members (no button, and API returns 403).
- [ ] Confirm an organisation cannot remove another organisation's member.
- [ ] Confirm self-removal is rejected by the API ("you cannot remove yourself").

## Documents

- [ ] Open an employee profile and confirm the Documents panel renders.
- [ ] Confirm an empty state shows when no documents exist.
- [ ] Upload a document (e.g. `other` kind) and confirm it appears in the list.
- [ ] Confirm the upload modal shows file size and kind selector (max 10 MB).
- [ ] Open a document and confirm it downloads/opens with correct filename and Content-Type.
- [ ] Delete a document and confirm the delete modal requires confirmation.
- [ ] Confirm a `document.created` audit event is recorded.
- [ ] Confirm a `document.deleted` audit event is recorded and the S3 object is removed.
- [ ] Confirm a view-only role can view but not upload/delete documents (no Upload button, no Delete).
- [ ] Confirm documents are organisation-scoped (other org's `employee_id` returns 400, other org's document id returns 404).
- [ ] Confirm the employee profile documents list filters by `employee_id`.

## Statutory Rules

- [ ] Open `/app/rules` and confirm seeded PAYE, NAPSA, NHIMA rules appear.
- [ ] Confirm `All kinds` filter shows all rules and kind filter narrows to one.
- [ ] Open a rule detail page and confirm payload JSON, source, and effective dates render.
- [ ] Confirm the source URL link opens the official source.
- [ ] Create a rule with `kind=paye`, `effective_from`, payload JSON, and source; confirm it appears in the list.
- [ ] Confirm duplicate `(kind, effective_from)` is rejected.
- [ ] Confirm a view-only role can view but the `Add rule` button is hidden.
- [ ] Confirm a `hr_manager` and `employer_director` can create rules; `employee` cannot (403).
- [ ] Confirm `GET /statutory-rules?as_of=YYYY-MM-DD` returns the latest effective row per filters.
- [ ] Confirm rules are organisation-scoped (other org's id returns 404).
- [ ] Confirm `statutory_rule.created` audit event is recorded.

## Leave Management

- [ ] Open `/app/leave` and confirm the directory shows all requests with Employee, Kind, Dates, Days, Status.
- [ ] Confirm `All statuses` and `All kinds` filters narrow the list.
- [ ] Confirm the balance row shows Accrued (2× months post 3-mo qualifying), Taken (approved annual), Closing.
- [ ] Request annual leave as `employee` for own record; confirm 201 and appears as pending.
- [ ] Confirm casual/temporary employee cannot request annual leave.
- [ ] Request `family_responsibility` nursing_7 (7d); confirm second request beyond 7 is rejected.
- [ ] Request `family_responsibility` care_3 beyond 3 is rejected.
- [ ] Request `mothers_day` 1 day; confirm second in same month is rejected and 12th in year is rejected.
- [ ] Request `paternity` with 5 days; confirm non-5 is rejected.
- [ ] Request `maternity` with 98 days; confirm <98 is rejected.
- [ ] Confirm `supervisor` can approve a direct report's pending request; `employee` cannot (403).
- [ ] Confirm `hr_manager` can approve any pending request; decision updates status and audit `leave_request.decided`.
- [ ] Confirm only pending can be decided; approved→approved is rejected.
- [ ] Confirm non-privileged employee can only request for self (other employee_id 400).
- [ ] Confirm leave is organisation-scoped (other org's id returns 404).
- [ ] Confirm employee view is scoped to self/reports for non-privileged (HR sees all).
- [ ] Confirm `GET /leave/balances?employee_id=&year=` returns accrued/taken/closing; `GET /leave/balances` returns self (+ reports for supervisor).

## Payroll

- [ ] Confirm the Payroll sidebar link is shown only to roles with `payroll.view`.
- [ ] Create a payroll period for a complete calendar month; reject a partial-month period and a duplicate period.
- [ ] Confirm payroll periods are organisation-scoped and payroll officers/HR can create or calculate, but only directors/super administrators can approve and lock.
- [ ] Calculate payroll for employees with accommodation, transport eligibility, and meal-provision combinations; verify only applicable allowances are included.
- [ ] Verify PAYE uses progressive bands and gross includes basic pay plus earnings/allowances.
- [ ] Verify employee NAPSA is 5% of gross up to the configured ceiling and employer NAPSA is a separate employer cost.
- [ ] Verify employee pension is 5% of basic for configured eligible contracts and employer pension is never included in the employee payslip response.
- [ ] Verify NHIMA employee deduction and employer contribution are shown separately.
- [ ] Verify gratuity accrual is 25% of eligible basic pay and appears only in employer costs.
- [ ] Confirm pending gratuity eligibility, partial-period employment, on-leave status, and a final settlement each create visible exceptions and prevent approval.
- [ ] Fix an employee exception and recalculate; confirm the previous draft calculation is replaced by a new snapshot and the exception count updates.
- [ ] Confirm a period cannot be approved while any payroll exception remains.
- [ ] Confirm an approved period cannot be recalculated and only an approved period can be locked.
- [ ] Confirm locking records actor/time and employee payslips become available only after locking.
- [ ] Confirm employee payslip endpoints return only the linked employee's locked payslip, earnings, employee deductions, and net pay; no organisation totals or employer-only costs are exposed.
- [ ] Confirm an unlinked employee or another organisation cannot access the payslip.
- [ ] Test payroll period, result register, exception display, and payslip views on a narrow/mobile viewport.
- [ ] Confirm final gratuity payout, leave payout, attendance adjustment, and statutory leave payout formula remain explicitly blocked for HR review rather than silently calculated.

## Audit Trail

- [ ] Confirm employee creation creates an audit event.
- [ ] Confirm employee updates create an audit event with old and new values.
- [ ] Confirm department creation creates an audit event.
- [ ] Confirm position creation creates an audit event.
- [ ] Confirm the audit event includes the actor user.
- [ ] Confirm the audit event includes the organisation.
- [ ] Confirm the audit event includes the entity ID.
- [ ] Confirm the audit event includes the action and timestamp.
- [ ] Confirm passwords and authentication tokens never appear in audit records.

## Persistence and Recovery

- [ ] Restart the API container.
- [ ] Confirm employee records remain available.
- [ ] Restart the PostgreSQL container.
- [ ] Confirm employee records remain available.
- [ ] Confirm migration `002_employees.sql` is applied only once.
- [ ] Confirm the database volume is persistent across container recreation.

## Failure States

- [ ] Stop the backend and open the employee directory.
- [ ] Confirm the frontend shows a useful loading or error state.
- [ ] Stop the backend while submitting an employee form.
- [ ] Confirm the submit button returns to an enabled state.
- [ ] Confirm the error is visible to the user.
- [ ] Confirm a failed submission does not create a partial employee record.
- [ ] Clear the browser session and reload an authenticated route.
- [ ] Restart the SvelteKit dev server after an HMR error.

## API Smoke Tests

```bash
curl http://localhost:1323/health
curl http://localhost:1323/api/v1/employees
```

The employee endpoint requires an authenticated session cookie.

## Current Scope Notes

- Email verification is not implemented yet.
- MFA is not implemented yet.
- Reference data supports list and create only; update and delete are not implemented yet.
- Member management supports list, create, role change, employee-record linking,
  and removal; member removal revokes access by deleting the membership (the
  user account is kept). Self-service is read-only (own record + reports for
  supervisors); self-service profile editing is not implemented yet.
- Access control is action-level RBAC scoped strictly per organisation; there is no cross-organisation or platform-level admin role yet.
- Contract and probation workflows are done. Payroll v1 covers monthly calculation, review, approval, locking, and employee payslips; attendance integration, final gratuity/leave settlements, and the statutory leave-payout formula remain unresolved. Documents minimal slice (employee-linked, private MinIO) is done.
