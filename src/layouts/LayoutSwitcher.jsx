import { LAYOUT_OPTIONS, setLayoutVariant, useLayoutVariant } from './layoutVariant.js'

// 只在本地開發時出現的版面切換列，不屬於網站內容。
export default function LayoutSwitcher({ page }) {
  const current = useLayoutVariant(page)
  return (
    <div className="font-biz fixed bottom-3 left-1/2 z-[90] flex -translate-x-1/2 items-center rounded-md bg-ink p-1 text-[13px] text-white shadow-lg" data-layout-switcher>
      <span className="whitespace-nowrap px-2 text-white/70">{page === 'home' ? '首頁' : '排行榜'}</span>
      {LAYOUT_OPTIONS.map(option => (
        <button
          key={option}
          type="button"
          aria-pressed={current === option}
          onClick={() => setLayoutVariant(page, option)}
          className={`h-9 min-w-10 whitespace-nowrap rounded px-2 ${current === option ? 'bg-white font-semibold text-ink' : 'hover:bg-white/15'}`}
        >
          {option === 'original' ? '原版' : option}
        </button>
      ))}
    </div>
  )
}
