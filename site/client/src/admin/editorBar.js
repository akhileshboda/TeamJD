import { createContext, useContext, useEffect, useRef } from 'react'

// On phones the capsule bar becomes the open editor's bar: the menu button, one line
// of status and Publish (CMS-SPEC.md, Detail screens). The editor describes its bar
// here; the shell draws it, and hides the What's new bell while an editor is open.
export const EditorBarContext = createContext(null)

// `bar` is { status, action, disabled, busy, onAction }, or null while loading.
export function useEditorBar(bar) {
  const setBar = useContext(EditorBarContext)
  const latest = useRef(bar)
  latest.current = bar
  const key = bar ? `${bar.status}|${bar.action}|${bar.disabled}|${bar.busy}` : ''
  useEffect(() => {
    if (!setBar) return undefined
    // The button always calls the newest handler, without redrawing the shell on every keystroke.
    setBar(latest.current ? { ...latest.current, onAction: () => latest.current?.onAction() } : null)
    return () => setBar(null)
  }, [setBar, key])
}
