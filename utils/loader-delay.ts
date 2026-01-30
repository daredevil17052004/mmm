/**
 * Simple helper to delay hiding loader for minimum duration
 * Ensures smooth UX by preventing flashing loaders
 */
export function delayHideLoader(setter: (v: boolean) => void, ms = 800) {
  setTimeout(() => setter(false), ms);
}
