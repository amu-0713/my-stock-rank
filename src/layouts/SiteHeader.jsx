import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import AuthMenu from '../components/AuthMenu.jsx'

const NAV_LINKS = [
  { href: '/#top', label: '總覽' },
  { href: '/#meta', label: '更新與聯絡' },
  { href: '/#disclaimer', label: '免責聲明' },
  { href: '/crypto', label: '加密貨幣策略' },
  { href: '/crypto/mix', label: '三策略混合' },
]

// wide：工具頁滿版；否則對齊 1240px 內容欄
export default function SiteHeader({ wide = false }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="relative z-40 shrink-0 border-b border-line bg-white">
      <div className={`flex items-center gap-8 ${wide ? 'h-14 px-4 md:px-5' : 'mx-auto h-16 max-w-[1240px] px-4 md:px-6 lg:h-[72px] lg:px-8'}`}>
        <a href="/#top" className="whitespace-nowrap text-base font-semibold text-ink">量化選股策略排名</a>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="主選單">
          {NAV_LINKS.map(link => (
            <a key={link.href} href={link.href} className="whitespace-nowrap py-2 text-[15px] text-ink hover:text-brand">{link.label}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:gap-5">
          <span className="hidden whitespace-nowrap text-[13px] text-ink-2 xl:block">資料僅供研究參考</span>
          <AuthMenu inline />
          <button
            type="button"
            onClick={() => setOpen(value => !value)}
            aria-expanded={open}
            aria-label={open ? '關閉選單' : '開啟選單'}
            className="-mr-2 flex h-11 w-11 items-center justify-center text-ink lg:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open ? (
        <nav className="absolute inset-x-0 top-full border-b border-line bg-white px-4 pb-4 shadow-lg md:px-6 lg:hidden" aria-label="主選單">
          {NAV_LINKS.map(link => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="block border-b border-line-soft py-3.5 text-base text-ink">{link.label}</a>
          ))}
          <p className="pt-4 text-[13px] text-ink-2">資料僅供研究參考</p>
        </nav>
      ) : null}
    </header>
  )
}
