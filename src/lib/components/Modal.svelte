<script lang="ts">
  let {
    open = false,
    eyebrow = "",
    title,
    description = "",
    confirmLabel,
    variant = "default",
    busy = false,
    confirmDisabled = false,
    children,
    onClose,
    onConfirm
  }: {
    open?: boolean;
    eyebrow?: string;
    title: string;
    description?: string;
    confirmLabel: string;
    variant?: "default" | "warning" | "danger";
    busy?: boolean;
    confirmDisabled?: boolean;
    children?: import("svelte").Snippet;
    onClose: () => void;
    onConfirm: () => void;
  } = $props();

  let overlay = $state<HTMLDivElement | null>(null);

  function closeIfBackground(event: MouseEvent) {
    if (event.target === overlay) onClose();
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") onClose();
  }

  function autofocus(node: HTMLElement) {
    const target = node.querySelector<HTMLElement>("button:not([data-cancel]), input, select");
    target?.focus();
  }
</script>

{#if open}
  <div class="modal-overlay" role="presentation" onclick={closeIfBackground} onkeydown={onKeydown} bind:this={overlay}>
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" use:autofocus>
      <header class="modal-head">
        {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
        <h2 id="modal-title">{title}</h2>
        {#if description}<p class="description">{description}</p>{/if}
      </header>
      <div class="modal-body">{@render children?.()}</div>
      <footer class="modal-actions">
        <button class="cancel" data-cancel onclick={onClose} disabled={busy}>Cancel</button>
        <button class={variant === "danger" ? "confirm danger" : "confirm"} onclick={onConfirm} disabled={busy || confirmDisabled}>{busy ? "Working..." : confirmLabel}</button>
      </footer>
    </div>
  </div>
{/if}

<style>
  .modal-overlay { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; background: #1c3235b3; padding: 20px; }
  .modal-card { width: min(100%, 460px); box-sizing: border-box; border: 1px solid #e0e6de; border-radius: 9px; background: #fff; box-shadow: 0 18px 50px #1c32351f; padding: 24px; }
  .modal-head { border-bottom: 1px solid #edf0eb; padding-bottom: 16px; }
  .eyebrow { margin: 0 0 8px; color: #719587; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .modal-head h2 { margin: 0; color: #29413e; font-family: Georgia, serif; font-size: 23px; font-weight: 400; letter-spacing: -.04em; }
  .description { margin: 9px 0 0; color: #84908c; font-size: 12px; line-height: 1.6; }
  .modal-body { padding: 18px 0 20px; }
  .modal-actions { display: flex; justify-content: flex-end; gap: 10px; border-top: 1px solid #edf0eb; padding-top: 16px; }
  .modal-actions button { border-radius: 5px; padding: 11px 15px; font-size: 11px; font-weight: 700; cursor: pointer; }
  .modal-actions button:disabled { opacity: .55; cursor: not-allowed; }
  .cancel { border: 1px solid #dbe1d9; background: #fff; color: #5f726b; }
  .cancel:hover { border-color: #c3ccc2; }
  .confirm { border: 0; background: #1c3235; color: #f1f5e9; }
  .confirm.danger { background: #a2544c; }
  .confirm:hover { opacity: .92; }
</style>