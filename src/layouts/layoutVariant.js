// 版面比較用（僅開發模式）：?layout=A|B|C|original，選擇會記在這台瀏覽器。
// 正式 build 一律使用原版，選定版面後整個檔案會移除。
import { useSyncExternalStore } from 'react'

export const LAYOUT_OPTIONS = ['original', 'A', 'B', 'C']
const listeners = new Set()
const storageKey = page => `layoutVariant:${page}`

export function layoutPageOf(pathname) {
  if (pathname === '/') return 'home'
  if (/^\/strategy\/[^/]+\/?$/.test(pathname)) return 'rank'
  return null
}

function read(page) {
  if (!import.meta.env.DEV || !page) return 'original'
  const fromUrl = layoutPageOf(window.location.pathname) === page
    ? new URLSearchParams(window.location.search).get('layout')
    : null
  if (LAYOUT_OPTIONS.includes(fromUrl)) return fromUrl
  const saved = localStorage.getItem(storageKey(page))
  return LAYOUT_OPTIONS.includes(saved) ? saved : 'A'
}

export function setLayoutVariant(page, value) {
  localStorage.setItem(storageKey(page), value)
  const url = new URL(window.location.href)
  url.searchParams.delete('layout')
  window.history.replaceState(window.history.state, '', url)
  listeners.forEach(notify => notify())
}

function subscribe(notify) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function useLayoutVariant(page) {
  return useSyncExternalStore(subscribe, () => read(page))
}
