import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

function getDisplayName(user) {
  if (!user) return ''
  const meta = user.user_metadata ?? {}
  return meta.full_name || meta.name || meta.preferred_username || user.email || '使用者'
}

function getAvatarUrl(user) {
  if (!user) return null
  return user.user_metadata?.avatar_url || user.user_metadata?.picture || null
}

function getInitial(name) {
  const text = (name || '?').trim()
  return text ? text.charAt(0).toUpperCase() : '?'
}

export default function AuthMenu() {
  const { user, loading, signInWithGoogle, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const rootRef = useRef(null)
  useEffect(() => {
    if (!open) return undefined

    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    setOpen(false)
  }, [user?.id])

  const handleSignIn = async () => {
    if (busy) return
    setBusy(true)
    try {
      await signInWithGoogle()
    } catch {
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    if (busy) return
    setBusy(true)
    try {
      await signOut()
      setOpen(false)
    } catch {
      // keep menu open so user can retry
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div
        className="h-10 w-16 shrink-0 animate-pulse rounded bg-wash"
        aria-hidden
      />
    )
  }

  if (!user) {
    return (
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={handleSignIn}
          disabled={busy}
          className="inline-flex h-10 items-center justify-center rounded border border-line bg-white px-4 text-sm font-medium text-ink hover:border-ink disabled:cursor-wait disabled:opacity-60"
          title="使用 Google 登入（選用）"
          aria-label="使用 Google 登入（選用）"
        >
          {busy ? '登入中…' : '登入'}
        </button>
      </div>
    )
  }

  const displayName = getDisplayName(user)
  const avatarUrl = getAvatarUrl(user)
  const initial = getInitial(displayName)

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex max-w-[12rem] items-center gap-2 rounded border border-line bg-white py-1 pl-1 pr-2 text-left hover:border-ink sm:max-w-[15rem]"
        aria-haspopup="menu"
        aria-expanded={open}
        title={displayName}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-8 w-8 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
            {initial}
          </span>
        )}
        <span className="min-w-0 truncate text-sm font-medium text-ink max-sm:hidden">
          {displayName}
        </span>
        <ChevronDown
          size={16}
          className={`ml-auto shrink-0 text-ink-2 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-52 overflow-hidden rounded-md border border-line bg-white shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={busy}
            className="flex w-full items-center px-4 py-2.5 text-left text-sm font-medium text-ink hover:bg-wash disabled:opacity-60"
          >
            {busy ? '登出中…' : '登出'}
          </button>
        </div>
      ) : null}
    </div>
  )
}
