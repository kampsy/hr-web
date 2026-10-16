<script lang="ts">
  import { api } from "../api";
  import { can } from "../stores/auth";
  import Modal from "./Modal.svelte";

  let { employeeId, onUploaded }: { employeeId: string; onUploaded: () => void } = $props();

  let open = $state(false);
  let file = $state<File | null>(null);
  let kind = $state("other");
  let busy = $state(false);
  let error = $state("");

  function pick(event: Event) {
    const input = event.target as HTMLInputElement;
    file = input.files?.[0] ?? null;
    error = "";
  }

  async function upload() {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      error = "File is too large. Maximum size is 10 MB.";
      return;
    }
    busy = true;
    error = "";
    try {
      const { document } = await api.createDocument({
        employee_id: employeeId,
        kind,
        filename: file.name,
        content_type: file.type || "application/octet-stream"
      });
      await api.uploadDocumentContent(document.id, file);
      open = false;
      file = null;
      (globalThis.document.getElementById("doc-file-input") as HTMLInputElement | null)?.form?.reset();
      onUploaded();
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to upload document.";
    } finally {
      busy = false;
    }
  }
</script>

{#if can("document.create")}
  <button class="add" onclick={() => (open = true)}>Upload document</button>
{/if}

<Modal
  open={open}
  eyebrow="Document"
  title="Upload a document"
  description="Files are stored privately and scoped to this employee."
  confirmLabel="Upload"
  busy={busy}
  confirmDisabled={!file}
  onClose={() => (open = false)}
  onConfirm={upload}
>
  {#if error}<div class="modal-error" role="alert">{error}</div>{/if}
  <div class="fields">
    <div><label for="doc-kind">Kind</label><select id="doc-kind" bind:value={kind}><option value="other">Other</option><option value="nrc">NRC</option><option value="contract">Contract</option><option value="payslip">Payslip</option></select></div>
    <div><label for="doc-file-input">File <small>Max 10 MB</small></label><input id="doc-file-input" type="file" onchange={pick} /></div>
    {#if file}<p class="picked">{file.name} · {(file.size / 1024).toFixed(1)} KB</p>{/if}
  </div>
</Modal>

<style>
  .add { border: 1px solid #dbe1d9; border-radius: 5px; background: #fff; padding: 9px 13px; color: #29413e; font-size: 11px; font-weight: 700; cursor: pointer; }
  .add:hover { border-color: #719587; color: #719587; }
  .modal-error { margin-bottom: 12px; border-radius: 5px; background: #f8e6e1; padding: 9px 11px; color: #a2544c; font-size: 11px; }
  .fields { display: grid; gap: 12px; }
  label { display: block; margin: 0 0 8px; color: #42524f; font-size: 10px; font-weight: 700; }
  label small { color: #9da8a1; font-weight: 400; }
  select, input[type="file"] { width: 100%; box-sizing: border-box; border: 1px solid #dbe1d9; border-radius: 5px; outline: 0; background: #fff; padding: 11px; color: #29413e; font-size: 12px; }
  select:focus, input:focus { border-color: #719587; box-shadow: 0 0 0 3px #7195871c; }
  .picked { margin: 0; color: #6a7a74; font-size: 11px; word-break: break-all; }
</style>