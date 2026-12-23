import SiteHeader from '../SiteHeader.jsx'
import {
  Count, DetailDialog, PageLinks, RankTable, RegimeSwitch, SearchBox, SelectionLegend,
} from './rankParts.jsx'
import { pageDates } from './rankHelpers.js'
import { useRankPage } from './useRankPage.js'

// A：滿版篩選器。標題、分頁、工具列由上而下，表格占滿剩餘空間。
export default function RankA(props) {
  const { id, title, tabItems, activeTab, setActiveTab, loading, error, regime, setRegime } = props
  const { rank, scrollContainerRef } = useRankPage(props)
  return (
    <div className="font-biz flex h-dvh flex-col overflow-y-auto bg-white text-ink">
      <SiteHeader wide />
      <div className="shrink-0 px-4 pt-4 md:px-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold md:text-[22px]">{title}</h1>
            <dl className="mt-1 grid grid-cols-2 gap-x-5 gap-y-0.5 text-[13px] md:flex">
              {pageDates(props).map(item => (
                <div key={item.label} title={item.title} className="flex gap-1.5 whitespace-nowrap">
                  <dt className="text-ink-2">{item.label}</dt>
                  <dd className={`font-medium tabular-nums ${item.className ?? ''}`}>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <PageLinks id={id} className="w-full md:w-auto [&>a]:flex-1" />
        </div>
      </div>
      <div className="mt-3 flex shrink-0 border-b border-line px-2 md:px-3" role="group" aria-label="排名類型">
        {tabItems.map(tab => (
          <button key={tab.id} type="button" aria-pressed={tab.id === activeTab} onClick={() => setActiveTab(tab.id)} className={`-mb-px h-11 flex-1 whitespace-nowrap border-b-2 px-2 text-[15px] md:flex-none ${tab.id === activeTab ? 'border-brand font-semibold text-ink' : 'border-transparent text-ink-2 hover:text-ink'}`}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 md:px-5">
        {rank.isMultiFactor ? <RegimeSwitch regime={regime} setRegime={setRegime} disabled={rank.loading} className="w-full md:w-auto" /> : null}
        <SearchBox rank={rank} className="flex-1 md:w-60 md:flex-none" />
        <Count rank={rank} />
        <SelectionLegend rank={rank} className="w-full md:ml-auto md:w-auto" />
      </div>
      <RankTable scrollRef={scrollContainerRef} rank={rank} loading={loading} error={error} />
      <DetailDialog selected={rank.selectedStock} onClose={() => rank.setSelectedStock(null)} />
    </div>
  )
}
