/** Moves focus from the lake or a neighboring scene to the story heading once the (lazy) story has rendered it. */
export function focusHeading(dialog: HTMLDialogElement) {
  const attempt = () => {
    const heading = dialog.querySelector<HTMLElement>('#project-heading')
    if (!heading || heading.closest('[aria-busy="true"]')) return false
    const focused = document.activeElement
    const untouched =
      focused === dialog ||
      focused === document.body ||
      !!focused?.closest('.project-window-bar, .story-end, .river')
    if (untouched) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    return true
  }
  if (attempt()) return () => {}
  const watch = new MutationObserver(() => {
    if (attempt()) watch.disconnect()
  })
  watch.observe(dialog, { childList: true, subtree: true })
  return () => watch.disconnect()
}
