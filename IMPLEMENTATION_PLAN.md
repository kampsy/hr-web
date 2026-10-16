# Zambia HR and Payroll System

Implementation roadmap for the `hr-web` frontend and `hr-cloud` REST backend.

## Technology Direction

- [x] SvelteKit 5 frontend.
- [x] Go Echo REST API.
- [x] PostgreSQL database.
- [x] `sqlx` with `pgx` database access.
- [x] Versioned embedded SQL migrations.
- [x] Custom Go authentication with frontend-owned forms.
- [ ] Asymmetric production token signing.
- [ ] MinIO document storage.
- [ ] Zoho SMTP notification delivery.
- [x] Docker deployment foundation.
- [x] Dockploy-compatible Compose configuration.
- [ ] Scheduled encrypted backup automation.

## Phase 1: Foundation

### Backend

- [x] Application configuration and environment variables.
- [x] PostgreSQL connection pooling.
- [x] Migration runner.
- [x] Health endpoint at `/health`.
- [x] Request logging and recovery middleware.
- [x] CORS configuration for the frontend.
- [x] REST API versioning under `/api/v1`.
- [ ] Complete OpenAPI documentation.
- [ ] Graceful shutdown handling.
- [ ] Production structured logging and observability.

### Authentication

- [x] Organisation registration.
- [x] User registration.
- [x] Password login.
- [x] Access-token session.
- [x] Refresh-token session.
- [x] Refresh-token persistence and rotation.
- [x] Logout and refresh-session revocation.
- [x] Current-user endpoint.
- [x] Argon2id password hashing.
- [ ] Email verification.
- [ ] Password-reset workflow.
- [ ] Login throttling and account lockout.
- [ ] MFA for privileged users.
- [ ] Asymmetric access-token signing before production.

### Roles and Permissions

- [x] Role seed records.
- [x] Organisation memberships.
- [x] Role displayed in the authenticated workspace.
- [x] Backend permission policies for every HR action.
- [x] Super Administrator role enforcement.
- [x] Employer/Director role enforcement.
- [x] HR Manager role enforcement.
- [x] Payroll Officer role enforcement.
- [x] Supervisor role enforcement.
- [x] Employee self-service role enforcement.
- [x] Role and permission administration screens.
- [x] Admin-created members with direct role assignment.
- [x] Member role change with audit trail.
- [x] Member removal.
- [x] Member to employee-record linking (self-service access).
- [x] Employee and supervisor self-service views of their own record.
- [ ] Self-service profile editing.

### Audit

- [x] Audit event database table.
- [x] Employee creation audit events.
- [x] Contract creation and decision audit events.
- [x] Probation creation and decision audit events.
- [x] Organisation-scoped audit API.
- [x] Audit trail frontend page at `/app/audit`.
- [x] Audit trail QA scenarios.
- [x] Department and position creation audit events.
- [ ] Field-level old-value/new-value display.
- [ ] Audit filters and pagination.
- [ ] Audit export.

## Phase 2: Employee Management

- [x] Employee master record schema.
- [x] Employee number.
- [x] Personal names.
- [x] Email and phone fields.
- [x] Restricted NRC/ID field storage.
- [x] Employment status.
- [x] Legal employment category.
- [x] Contract type.
- [x] Start date.
- [x] Basic salary.
- [x] Accommodation status.
- [x] NAPSA and NHIMA registration fields.
- [x] Pension and gratuity arrangement fields.
- [x] Organisation-scoped employee list API.
- [x] Employee create API.
- [x] Employee detail API.
- [x] Employee update API.
- [x] Employee directory at `/app/employees`.
- [x] Employee creation page at `/app/employees/new`.
- [x] Employee profile page at `/app/employees/[id]`.
- [x] Employee search.
- [x] Empty, loading, error, and mobile states.
- [x] Employee frontend edit page.
- [x] Department administration.
- [x] Position administration.
- [x] Supervisor administration and selection.
- [ ] Employee document attachments.

## Phase 3: Contract Management

- [x] Contract schema and migration.
- [x] Employee-linked contracts.
- [x] Permanent, fixed-term, long-term, and short-term types.
- [x] Start and end dates.
- [x] Salary and terms.
- [x] Allowances JSON configuration storage.
- [x] Active, terminated, and pending decision states.
- [x] Contract list API.
- [x] Expiring-contract API.
- [x] Contract creation API.
- [x] Contract detail API.
- [x] Renew, terminate, and review-later decision API.
- [x] Contract directory at `/app/contracts`.
- [x] Contract creation page at `/app/contracts/new`.
- [x] Contract profile page at `/app/contracts/[id]`.
- [x] Days-remaining display.
- [x] 60-day expiry filtering.
- [x] Dashboard contract review count.
- [ ] 60/30/7-day scheduled notifications.
- [ ] Renewal form with new dates, terms, salary, approvals, and documents.
- [ ] Termination form with notice and final-pay information.

## Phase 4: Probation Management

- [x] Probation schema and migration.
- [x] Employee and supervisor links.
- [x] Start and review dates.
- [x] Duration.
- [x] Assessment notes.
- [x] Pending, confirmed, and terminated states.
- [x] Probation list API.
- [x] Action-required API.
- [x] Probation creation API.
- [x] Probation detail API.
- [x] Confirm employee decision.
- [x] Extend/review decision.
- [x] Terminate decision.
- [x] Probation directory at `/app/probation`.
- [x] Probation creation page at `/app/probation/new`.
- [x] Probation profile page at `/app/probation/[id]`.
- [x] Action-required filtering.
- [x] Dashboard probation review count.
- [ ] 60/30/14/7-day scheduled notifications.
- [ ] Confirmation letter generation.
- [ ] Documented termination workflow.

## Phase 5: Documents and Notifications

- [x] MinIO deployment and private bucket.
- [x] Document metadata API.
- [ ] Contract document uploads.
- [x] Employee document uploads.
- [ ] Probation and confirmation documents.
- [x] Signed, expiring document URLs.
- [x] Document permissions.
- [ ] Document acknowledgement.
- [ ] Notification database model.
- [ ] Dashboard notification centre.
- [ ] Zoho SMTP integration.
- [ ] Contract expiry notifications.
- [ ] Probation expiry notifications.
- [ ] Failed notification retries.
- [ ] Notification templates.
- [ ] Scheduled job execution history.

## Phase 6: Leave Management

- [x] Leave eligibility by legal category.
- [x] Qualifying service date.
- [x] Two-day-per-qualifying-month accrual rule.
- [x] Opening balances.
- [x] Monthly accrual records.
- [x] Leave taken and approved leave.
- [x] Cancellations and adjustments.
- [ ] Carry-forward balances.
- [x] Closing balances.
- [x] Leave request API.
- [x] Leave approval workflow.
- [x] Employee leave balance page.
- [x] HR leave plan page.
- [x] Leave liability calculation.
- [ ] Termination leave payout calculation.
- [ ] Leave alerts.

## Phase 7: Zambia Statutory Rules

- [x] Versioned statutory-rules schema.
- [x] Effective dates.
- [x] Source and reference fields.
- [x] Change history.
- [ ] Authorised approval.
- [ ] Minimum wages by sector and job category.
- [x] PAYE bands.
- [x] NAPSA basis, rate, and ceiling.
- [x] NHIMA basis and rate.
- [ ] Housing percentage.
- [ ] Transport allowance rules.
- [ ] Lunch allowance rules.
- [ ] Pension settings.
- [ ] Gratuity settings.
- [ ] Leave rules.
- [x] Statutory rule administration frontend.
- [x] Verified official Zambia rule seed data.

## Phase 8: Payroll

- [ ] Payroll periods.
- [ ] Payroll cut-off configuration.
- [ ] Employee legal-category evaluation.
- [ ] Minimum-wage compliance check.
- [ ] Housing calculation.
- [ ] Transport calculation.
- [ ] Lunch calculation.
- [ ] Contractual allowance calculation.
- [ ] Gross earnings calculation.
- [ ] Employee NAPSA deduction.
- [ ] Employer NAPSA contribution.
- [ ] Employee NHIMA deduction.
- [ ] Employer NHIMA contribution.
- [ ] PAYE calculation.
- [ ] Pension calculation.
- [ ] Gratuity calculation.
- [ ] Leave-related payroll items.
- [ ] Net salary calculation.
- [ ] Employer cost calculation.
- [ ] Payroll exceptions.
- [ ] Payroll approval workflow.
- [ ] Payroll locking.
- [ ] Payslip generation.
- [ ] Payslip storage and employee access.
- [ ] Payroll audit records.

## Phase 9: Performance and Self-Service

- [ ] Configurable performance templates.
- [ ] Attendance and punctuality scoring.
- [ ] Work quality and productivity scoring.
- [ ] Customer service, teamwork, and communication scoring.
- [ ] Conduct, targets, initiative, and compliance scoring.
- [ ] Overall rating and recommendation.
- [ ] Employee comments.
- [ ] Employee acknowledgement.
- [ ] Monthly assessment reminders.
- [ ] Employee self-service portal.
- [ ] Personal information view.
- [ ] Contract and probation view.
- [ ] Payslip view.
- [ ] Leave requests and balances.
- [ ] Performance assessments.
- [ ] HR communications.
- [ ] Approved document access.

## Phase 10: Compliance Dashboard and Reports

- [x] Employee count dashboard card.
- [x] Contract review dashboard card.
- [x] Probation review dashboard card.
- [x] Organisation member dashboard card.
- [ ] Employees below minimum wage.
- [ ] Missing statutory registrations.
- [ ] Leave balances and outstanding leave.
- [ ] Payroll exceptions.
- [ ] Gratuity liabilities.
- [ ] Pension exceptions.
- [ ] Statutory contribution summaries.
- [ ] Documents requiring attention.
- [ ] Employee register report.
- [ ] Contract expiry report.
- [ ] Probation report.
- [ ] Performance report.
- [ ] Leave accrual and utilisation report.
- [ ] Leave liability report.
- [ ] Payroll register.
- [ ] Payslip report.
- [ ] NAPSA report.
- [ ] NHIMA report.
- [ ] Pension report.
- [ ] Gratuity liability report.
- [ ] Minimum-wage compliance report.
- [ ] Employee cost report.
- [ ] Statutory compliance report.

## Deployment and Operations

- [x] Backend Dockerfile.
- [x] Frontend Dockerfile.
- [x] PostgreSQL Compose service.
- [x] Internal Docker network.
- [x] Persistent PostgreSQL volume.
- [x] Runtime secret configuration.
- [x] Required Compose secret checks.
- [x] Local container smoke tests.
- [ ] MinIO Compose service.
- [ ] SMTP configuration in Dockploy.
- [ ] Staging deployment.
- [ ] Production deployment.
- [ ] Scheduled PostgreSQL backups.
- [ ] MinIO backups.
- [ ] Backup restoration test.
- [ ] Off-server backup copy.

## Verification Status

- [x] Backend unit tests pass.
- [x] Backend `go vet` passes.
- [x] Frontend `svelte-check` passes.
- [x] Frontend `oxlint` passes.
- [x] Frontend production build passes.
- [x] Svelte autofixer passes for implemented components.
- [x] PostgreSQL migrations have been applied through probation migration `004`.
- [x] Authentication smoke test completed.
- [x] Employee creation smoke test completed.
- [x] Contract creation and expiry-query smoke test completed.
- [x] Probation creation and action-required-query smoke test completed.
- [x] Audit API smoke test completed.
- [x] Reference data (departments and positions) smoke test completed.
- [x] Member administration and permission-enforcement smoke test completed.
- [ ] Playwright end-to-end suite for HR workflows.
- [ ] PostgreSQL Testcontainers integration suite.
- [ ] Full permission-isolation test suite.
- [ ] Restore and disaster-recovery test.
