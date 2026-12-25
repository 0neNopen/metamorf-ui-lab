let supported: boolean | undefined;

/**
 * Whether a WebGL 2 context can be created. Asked before the 3D chunk is requested, so a device
 * without it never downloads three.js. The probe context is released straight away.
 */
export function supportsWebGL(): boolean {
  if (supported === undefined) {
    const context = document.createElement('canvas').getContext('webgl2');
    supported = context !== null;
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return supported;
}
