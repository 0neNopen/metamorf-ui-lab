/**
 * Copies text and reports whether it worked. The async API only exists on secure origins, so a page
 * opened over plain HTTP on a local network needs the older selection-based route.
 */
export async function copyText(text: string): Promise<boolean> {
  if (window.isSecureContext && 'clipboard' in navigator) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission can be refused even here. Fall through and try the selection route.
    }
  }

  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.append(field);
  const previousFocus = document.activeElement;
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  return copied;
}
