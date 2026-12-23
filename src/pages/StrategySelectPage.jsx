import { Link } from 'react-router-dom'
import PageShell from '../components/PageShell.jsx'
import { STRATEGY_ENTRIES } from '../data/strategyEntries.js'

export default function StrategySelectPage() {
  return (
    <PageShell
      title="選擇策略"
      description="請選擇要查看的排名與持股"
      actions={<Link to="/" className="inline-flex h-11 items-center rounded border border-line px-5 text-[15px] font-medium hover:border-ink">返回首頁</Link>}
    >
      <ul>
        {STRATEGY_ENTRIES.map((s) => (
          <li key={s.id} className="border-b border-line">
            <Link to={s.to} className="group grid items-center gap-x-8 gap-y-2 py-8 md:grid-cols-12 lg:py-10">
              <span className="text-[22px] font-semibold group-hover:text-brand md:col-span-4 lg:text-[28px]">{s.name}</span>
              <span className="text-base text-ink-2 md:col-span-4">{s.tagline}</span>
              <span className="text-sm text-ink-2 md:col-span-2">更新：{s.updateNote}</span>
              <span className="mt-3 inline-flex h-11 items-center justify-center rounded bg-brand px-5 text-[15px] font-medium text-white group-hover:bg-brand-deep md:col-span-2 md:mt-0 md:justify-self-end">進入策略</span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
