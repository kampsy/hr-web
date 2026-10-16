<script lang="ts">
  import { onMount } from "svelte";
  import { api, type Document } from "../api";
  import { can } from "../stores/auth";
  import Modal from "./Modal.svelte";

  let { employeeId }: { employeeId: string } = $props();

  let documents = $state<Document[]>([]);
  let loading = $state(true);
  let error = $state("");
  let busy = $state<string | null>(null);
  let toDelete = $state<Document | null>(null);
  let deleteOpen = $state(false);

  async function load() {
    loading = true;
    error = "";
    try {
      documents = (await api.documents(employeeId)).documents ?? [];
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to load documents.";
    } finally {
      loading = false;
    }
  }

  onMount(() => void load());

  async function openDoc(doc: Document) {
    try {
      const blob = await api.downloadDocument(doc.id);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to open document.";
    }
  }

  function confirmDelete(doc: Document) {
    toDelete = doc;
    deleteOpen = true;
  }

  async function doDelete() {
    if (!toDelete) return;
    busy = toDelete.id;
    error = "";
    try {
      await api.deleteDocument(toDelete.id);
      deleteOpen = false;
      toDelete = null;
      await load();
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Unable to delete document.";
    } finally {
      busy = null;
    }
  }
</script>

<section class="doc-list">
  {#if error}<div class="error" role="alert">{error}</div>{/if}
  {#if loading}
    <div class="loading"><span class="spin"></span><p>Loading documents...</p></div>
  {:else if documents.length === 0}
    <p class="empty">No documents yet. Upload one to get started.</p>
  {:else}
    <ul>
      {#each documents as doc (doc.id)}
        <li>
          <div class="info"><b>{doc.filename}</b><small>{doc.kind.replaceAll("_", " ")} · {new Intl.DateTimeFormat("en-ZM", { dateStyle: "medium" }).format(new Date(doc.created_at))} · {doc.content_type}</small></div>
          <div class="actions">
            <button class="link" onclick={() => openDoc(doc)}>Open</button>
            {#if can("document.delete")}<button class="danger" onclick={() => confirmDelete(doc)} disabled={busy === doc.id}>{busy === doc.id ? "Working..." : "Delete"}</button>{/if}
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<Modal
  open={deleteOpen}
  eyebrow="Delete document"
  title={toDelete ? `Delete ${toDelete.filename}?` : "Delete document?"}
  description="The file will be removed from storage and the record deleted. This cannot be undone."
  confirmLabel="Delete document"
  variant="danger"
  busy={busy !== null}
  onClose={() => (deleteOpen = false)}
  onConfirm={doDelete}
>
  {#if toDelete}<p class="modal-detail">{toDelete.filename} · {toDelete.content_type}</p>{/if}
</Modal>

<style>
  .doc-list { margin-top: 14px; }
  .error { border-radius: 5px; background: #f8e6e1; padding: 10px 13px; color: #a2544c; font-size: 11px; }
  .loading { display: flex; align-items: center; gap: 10px; margin-top: 12px; color: #9aa49f; font-size: 11px; }
  .spin { width: 16px; height: 16px; border: 2px solid #e0e6de; border-top-color: #719587; border-radius: 50%; animation: spin .8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .empty { margin: 12px 0 0; color: #9aa49f; font-size: 11px; line-height: 1.5; }
  ul { margin: 0; padding: 0; list-style: none; }
  li { display: flex; align-items: center; justify-content: space-between; gap: 12px; border-bottom: 1px solid #f0f2ee; padding: 11px 0; }
  li:last-child { border-bottom: 0; }
  .info b { display: block; color: #405450; font-size: 11px; font-weight: 600; }
  .info small { display: block; margin-top: 3px; color: #9aa49f; font-size: 10px; text-transform: capitalize; }
  .actions { display: flex; gap: 8px; }
  .actions button { border-radius: 5px; padding: 7px 10px; font-size: 10px; font-weight: 700; cursor: pointer; }
  .link { border: 1px solid #dbe1d9; background: #fff; color: #29413e; }
  .link:hover { border-color: #719587; color: #719587; }
  .danger { border: 1px solid #eccfc6; background: #fff; color: #a2544c; }
  .danger:hover { background: #f8e6e1; }
  .modal-detail { margin: 0; color: #6a7a74; font-size: 12px; word-break: break-all; }
</style>