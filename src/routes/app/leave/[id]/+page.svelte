<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { Badge, Button, Note, Spinner, Textarea } from "kampsy-ui";
  import * as Modal from "kampsy-ui";
  import * as Select from "kampsy-ui";
  import { ArrowLeft } from "kampsy-ui/icons";
  import { api, type LeaveRequest } from "../../../../lib/api";
  import { can } from "../../../../lib/stores/auth";

  type Row = [label: string, value: string];

  let { params }: { params: { id: string } } = $props();
  let req = $state<LeaveRequest | null>(null);
  let loading = $state(true);
  let error = $state("");
  let busy = $state(false);
  let decideOpen = $state(false);
  let decision = $state("approved");
  let reason = $state("");

  const statusVariants: Record<string, "amber" | "green" | "red" | "gray"> = {
    pending: "amber",
    approved: "green",
    rejected: "red",
    cancelled: "gray"
  };

  const titleCase = (value: string) =>
    value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  let statusVariant = $derived(statusVariants[req?.status ?? ""] ?? "gray");
  let detailRows = $derived<Row[]>(
    req
      ? [
          ["Employee", req.employee_name],
          ["Kind", titleCase(req.kind) + (req.subtype ? ` (${req.subtype})` : "")],
          ["Dates", `${req.from_date} → ${req.to_date}`],
          ["Days", String(req.days)],
          ["Reason", req.reason || "—"],
          ["Status", titleCase(req.status)]
        ]
      : []
  );
  let decisionRows = $derived<Row[]>(
    req && req.status !== "pending"
      ? [
          ["Decided by", req.decided_by || "—"],
          ["Decision", titleCase(req.status)],
          ["Reason", req.decision_reason || "—"],
          ["Decided at", req.decided_at ? new Date(req.decided_at).toLocaleDateString() : "—"]
        ]
      : []
  );
  let modalTitle = $derived(
    decision === "approved" ? "Approve this request?" : decision === "rejected" ? "Reject this request?" : "Cancel this request?"
  );
  let confirmLabel = $derived(decision === "approved" ? "Approve" : decision === "rejected" ? "Reject" : "Cancel request");
  let confirmVariant = $derived<"default" | "error" | "warning">(
    decision === "approved" ? "default" : decision === "rejected" ? "error" : "warning"
  );

  onMount(async () => {
    try {
      req = (await api.leaveRequest(params.id)).request;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load leave request.";
    } finally {
      loading = false;
    }
  });

  async function doDecide() {
    if (!req) return;
    busy = true;
    error = "";
    try {
      req = (await api.decideLeaveRequest(req.id, decision, reason)).request;
      decideOpen = false;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to decide.";
    } finally {
      busy = false;
    }
  }
</script>

<svelte:head><title>{req ? `${titleCase(req.kind)} leave` : "Leave"} | Bwalia HR</title></svelte:head>

<div class="mx-auto max-w-4xl px-6 py-10 text-kui-light-gray-1000 dark:text-kui-dark-gray-1000">
  <Button variant="tertiary" size="small" onclick={() => goto("/app/leave")}>
    {#snippet prefix()}<ArrowLeft />{/snippet}
    Back to leave
  </Button>

  {#if loading}
    <div class="mt-12 flex items-center gap-3 text-sm text-kui-light-gray-600 dark:text-kui-dark-gray-600">
      <Spinner />
      Loading leave request...
    </div>
  {:else if error && !req}
    <div class="mt-6">
      <Note type="error">
        {error}
        {#snippet action()}
          <Button size="tiny" variant="secondary" onclick={() => goto("/app/leave")}>Return to leave</Button>
        {/snippet}
      </Note>
    </div>
  {:else if req}
    <header class="mt-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-xs font-medium uppercase tracking-widest text-kui-light-gray-600 dark:text-kui-dark-gray-600">
          Leave request · {titleCase(req.kind)}
        </p>
        <h1 class="mt-2 text-2xl font-semibold tracking-tight">{req.employee_name}</h1>
        <p class="mt-1 text-sm text-kui-light-gray-900 dark:text-kui-dark-gray-900">
          {req.employee_number} · {req.from_date} → {req.to_date} · {req.days} {req.days === 1 ? "day" : "days"}
        </p>
      </div>
      <div class="flex items-center gap-3">
        <Badge variant={statusVariant} contrast="low">{titleCase(req.status)}</Badge>
        {#if req.status === "pending" && can("leave.approve")}
          <Button size="small" onclick={() => (decideOpen = true)}>Decide</Button>
        {/if}
      </div>
    </header>

    {#if error}
      <div class="mt-6"><Note type="error">{error}</Note></div>
    {/if}

    <div class="mt-6 grid gap-4 md:grid-cols-2">
      <section class="rounded-xl border border-kui-light-gray-200 bg-kui-light-bg p-6 dark:border-kui-dark-gray-400 dark:bg-kui-dark-bg">
        <div class="flex items-start justify-between border-b border-kui-light-gray-200 pb-4 dark:border-kui-dark-gray-400">
          <div>
            <p class="text-xs font-medium uppercase tracking-widest text-kui-light-gray-600 dark:text-kui-dark-gray-600">Request</p>
            <h2 class="mt-1 text-lg font-medium">Details</h2>
          </div>
          <span class="text-xs font-semibold text-kui-light-gray-500 dark:text-kui-dark-gray-500">01</span>
        </div>
        <dl class="mt-1">
          {#each detailRows as [label, value] (label)}
            <div class="flex items-baseline justify-between gap-4 border-b border-kui-light-gray-alpha-200 py-3 last:border-b-0 dark:border-kui-dark-gray-alpha-200">
              <dt class="text-xs text-kui-light-gray-600 dark:text-kui-dark-gray-600">{label}</dt>
              <dd class="max-w-[65%] text-right text-sm text-kui-light-gray-900 dark:text-kui-dark-gray-900">{value}</dd>
            </div>
          {/each}
        </dl>
      </section>

      <section class="rounded-xl border border-kui-light-gray-200 bg-kui-light-bg p-6 dark:border-kui-dark-gray-400 dark:bg-kui-dark-bg">
        <div class="flex items-start justify-between border-b border-kui-light-gray-200 pb-4 dark:border-kui-dark-gray-400">
          <div>
            <p class="text-xs font-medium uppercase tracking-widest text-kui-light-gray-600 dark:text-kui-dark-gray-600">Workflow</p>
            <h2 class="mt-1 text-lg font-medium">Decision</h2>
          </div>
          <span class="text-xs font-semibold text-kui-light-gray-500 dark:text-kui-dark-gray-500">02</span>
        </div>
        {#if req.status === "pending"}
          <div class="pt-4">
            <Note type="warning">Pending approval — handled by HR manager or the employee's supervisor.</Note>
          </div>
        {:else}
          <dl class="mt-1">
            {#each decisionRows as [label, value] (label)}
              <div class="flex items-baseline justify-between gap-4 border-b border-kui-light-gray-alpha-200 py-3 last:border-b-0 dark:border-kui-dark-gray-alpha-200">
                <dt class="text-xs text-kui-light-gray-600 dark:text-kui-dark-gray-600">{label}</dt>
                <dd class="max-w-[65%] text-right text-sm text-kui-light-gray-900 dark:text-kui-dark-gray-900">{value}</dd>
              </div>
            {/each}
          </dl>
        {/if}
      </section>
    </div>

    <Modal.Root bind:active={decideOpen}>
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>{modalTitle}</Modal.Title>
          <Modal.Subtitle>The balance updates immediately and the action is audited.</Modal.Subtitle>
        </Modal.Header>
        <Modal.Body>
          <div class="space-y-4">
            <Select.Root bind:value={decision} size="medium">
              <Select.Trigger><Select.Value placeholder="Decision" /></Select.Trigger>
              <Select.Content>
                <Select.Item value="approved">Approved</Select.Item>
                <Select.Item value="rejected">Rejected</Select.Item>
                <Select.Item value="cancelled">Cancelled</Select.Item>
              </Select.Content>
            </Select.Root>
            <Textarea bind:value={reason} label="Reason (optional)" placeholder="Add context for this decision..." />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Modal.Action>
            <Button variant="secondary" disabled={busy} onclick={() => (decideOpen = false)}>Cancel</Button>
            <Button variant={confirmVariant} loading={busy} onclick={doDecide}>{confirmLabel}</Button>
          </Modal.Action>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  {/if}
</div>
