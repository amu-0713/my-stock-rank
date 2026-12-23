import SiteHeader from '../SiteHeader.jsx'
import {
  Count, DetailDialog, PageLinks, RankTable, RegimeSwitch, SearchBox, SelectionLegend,
} from './rankParts.jsx'
import { pageDates } from './rankHelpers.js'
import { useRankPage } from './useRankPage.js'

// B：左側控制欄。所有條件集中在左欄，右側只有表格。
export default function RankB(props) {
  const { id, title, tabItems, activeTab, setActiveTab, loading, error, regime, setRegime } = props
  const { rank, scrollContainerRef } = useRankPage(props)
  return (
    <div className="font-biz flex h-dvh flex-col overflow-y-auto bg-white text-ink">
      <SiteHeader wide />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className="flex shrink-0 flex-col gap-4 border-b border-line bg-wash px-4 py-4 lg:w-[280px] lg:gap-7 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <div>
            <h1 className="text-xl font-semibold lg:text-[22px]">{title}</h1>
            <dl className="mt-2 grid grid-cols-2 gap-x-6 text-[13px] lg:mt-4 lg:block lg:text-sm">
              {pageDates(props).map(item => (
                <div key={item.label} title={item.title} className="flex justify-between gap-2 whitespace-nowrap py-0.5 lg:border-t lg:border-line lg:py-2">
                  <dt className="text-ink-2">{item.label}</dt>
                  <dd className={`font-medium tabular-nums ${item.className ?? ''}`}>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div role="group" aria-label="排名類型" className="-mx-4 flex border-y border-line bg-white lg:-mx-5 lg:flex-col">
            {tabItems.map(tab => (
              <button key={tab.id} type="button" aria-pressed={tab.id === activeTab} onClick={() => setActiveTab(tab.id)} className={`h-11 flex-1 whitespace-nowrap px-2 text-sm lg:flex-none lg:border-b lg:border-line-soft lg:px-5 lg:text-left lg:text-[15px] lg:last:border-b-0 ${tab.id === activeTab ? 'bg-ink font-semibold text-white' : 'text-ink-2 hover:text-ink'}`}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-3">
            <SearchBox rank={rank} className="w-full flex-1 lg:flex-none" />
            {rank.isMultiFactor ? <RegimeSwitch regime={regime} setRegime={setRegime} disabled={rank.loading} /> : null}
          </div>
          <PageLinks id={id} className="[&>a]:flex-1 lg:mt-auto lg:flex-col [&>a]:lg:flex-none" />
        </aside>
        <section className="flex min-h-[420px] min-w-0 flex-1 flex-col">
          <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-5 gap-y-1 border-b border-line px-4 py-2 lg:px-5">
            <h2 className="text-base font-semibold">{tabItems.find(tab => tab.id === activeTab)?.label}</h2>
            <Count rank={rank} />
            <SelectionLegend rank={rank} className="sm:ml-auto" />
          </div>
          <RankTable scrollRef={scrollContainerRef} rank={rank} loading={loading} error={error} />
        </section>
      </div>
      <DetailDialog selected={rank.selectedStock} onClose={() => rank.setSelectedStock(null)} />
    </div>
  )
}
