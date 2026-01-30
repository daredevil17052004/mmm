export function askAI(message: string) {
  if (typeof window === "undefined") return

  window.dispatchEvent(
    new CustomEvent("creo:ask-ai", {
      detail: { message: message.trim() },
    }),
  )
}
