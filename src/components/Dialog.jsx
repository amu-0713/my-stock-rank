import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

// 全站共用彈窗：手機貼齊底部，桌機置中；Esc 或點背景可關閉
export default function Dialog({ label, onClose, children }) {
  useEffect(() => {
    const onKeyDown = event => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return createPortal(
    <div className="font-biz fixed inset-0 z-[100] flex items-end justify-center bg-ink/50 md:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={label} className="relative max-h-[90dvh] w-full overflow-y-auto rounded-t-md bg-white p-5 text-ink shadow-xl md:max-w-lg md:rounded-md md:p-7" onClick={event => event.stopPropagation()}>
        <button type="button" autoFocus onClick={onClose} aria-label="關閉" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded text-ink-2 hover:bg-wash hover:text-ink"><X size={20} /></button>
        {children}
      </div>
    </div>,
    document.body,
  )
}
