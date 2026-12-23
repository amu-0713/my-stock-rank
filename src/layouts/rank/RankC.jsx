import SiteHeader from '../SiteHeader.jsx'
import { formatMaybeNumber, getDisplayedRank, tooltipTexts } from '../../components/useRankList.js'
import {
  ChartLink, Count, DetailDialog, FilterMark, ListState, LoadMore, MetricValue, PageLinks, RankChange,
  RegimeSwitch, Score, SearchBox, SelectionLegend, StockDetail,
} from './rankParts.jsx'
import { pageDates, selectedBg, sortColumns, sortMark } from './rankHelpers.js'
import { useRankPage } from './useRankPage.js'

function MetricDetail({ rank, row }) {
  return (
    <dl className="mt-5 border-t border-line text-sm">
      {rank.metricColumns.map(column => (
        <div key={column.key} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line-soft py-2.5">
          <dt className="leading-relaxed text-ink-2">{tooltipTexts[column.key]?.split('\n').slice(0, 2).map(line => <span key={line} className="block first:font-medium first:text-ink">{line}</span>) ?? column.label}</dt>
          <dd className="text-base"><MetricValue column={column} row={row} /></dd>
        </div>
      ))}
    </dl>
  )
}

// C：清單加詳情。左側兩行式清單，右側固定顯示所選股票。
export default function RankC(props) {
  const { id, title, tabItems, activeTab, setActiveTab, loading, error, regime, setRegime } = props
  const { rank, scrollContainerRef } = useRankPage(props)
  const state = ListState({ rank, loading, error })
  const picked = rank.selectedStock?.data
  // 換清單或模式後，沿用同一檔股票在新清單中的資料；不在清單內就顯示第一筆
  const current = rank.sortedRows.find(row => row.stock_id === picked?.stock_id) ?? rank.sortedRows[0]

  return (
    <div className="font-biz flex h-dvh flex-col overflow-y-auto bg-white text-ink">
      <SiteHeader wide />
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-x-8 gap-y-3 bg-ink px-4 py-4 text-white md:px-5">
        <h1 className="text-xl font-semibold md:text-[22px]">{title}</h1>
        <dl className="grid w-full grid-cols-2 gap-x-6 gap-y-1 text-[13px] md:flex md:w-auto md:gap-x-8">
          {pageDates(props).map(item => (
            <div key={item.label} title={item.title} className="flex gap-2 md:block">
              <dt className="whitespace-nowrap text-white/75">{item.label}</dt>
              <dd className="whitespace-nowrap font-medium tabular-nums md:text-[15px]">{item.value}</dd>
            </div>
          ))}
        </dl>
        <PageLinks id={id} className="w-full lg:hidden [&>a]:flex-1" />
      </div>
      <div className="flex min-h-[420px] flex-1">
        <section className="flex min-w-0 flex-1 flex-col lg:max-w-[720px] lg:border-r lg:border-line">
          <div className="shrink-0 space-y-2.5 border-b border-line px-4 py-3 md:px-5">
            <div role="group" aria-label="排名類型" className="flex rounded border border-line">
              {tabItems.map(tab => (
                <button key={tab.id} type="button" aria-pressed={tab.id === activeTab} onClick={() => setActiveTab(tab.id)} className={`h-11 flex-1 whitespace-nowrap border-l border-line px-1 text-sm first:border-l-0 md:h-9 ${tab.id === activeTab ? 'bg-ink font-medium text-white' : 'text-ink-2 hover:text-ink'}`}>{tab.label}</button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <SearchBox rank={rank} className="w-full sm:w-auto sm:flex-1" />
              {rank.isMultiFactor ? <RegimeSwitch regime={regime} setRegime={setRegime} disabled={rank.loading} className="flex-1 sm:flex-none" /> : null}
              <Count rank={rank} />
            </div>
            <SelectionLegend rank={rank} />
          </div>
          <div className="flex shrink-0 overflow-x-auto border-b border-line bg-wash px-2 text-[13px] text-ink-2 md:px-3" role="group" aria-label="排序">
            {sortColumns(rank).filter(column => column.sortable).map(column => (
              <button key={column.key} type="button" title={tooltipTexts[column.key]} aria-pressed={rank.sortKey === column.key} onClick={() => rank.handleSortChange(column.key)} className={`h-11 whitespace-nowrap px-2 -outline-offset-2 md:h-9 ${rank.sortKey === column.key ? 'font-semibold text-ink' : 'hover:text-ink'}`}>
                {column.label}{sortMark(rank, column.key)}
              </button>
            ))}
          </div>
          <div ref={scrollContainerRef} className="min-h-[300px] flex-1 overflow-y-auto overscroll-contain">
            {state ?? (
              <ol>
                {rank.displayedRows.map((row, index) => {
                  const selected = row.stock_id === current?.stock_id
                  return (
                    <li key={`${row.base_rank ?? index}-${row.stock_id}`} className={`relative border-b border-line-soft ${selectedBg(rank, row)} ${selected ? 'lg:shadow-[inset_3px_0_0_#1f45c4]' : ''}`}>
                      <button type="button" aria-label={`${row.stock_id} ${row.name}`} aria-current={selected ? 'true' : undefined} title="-點擊顯示近五日分數走勢-" onClick={() => rank.setSelectedStock({ data: row, rank: row.base_rank })} className="absolute inset-0 -outline-offset-2 hover:bg-ink/5" />
                      <div className="pointer-events-none relative grid grid-cols-[36px_minmax(0,1fr)_auto_24px] items-center gap-x-3 px-4 py-2.5 md:px-5">
                        <span className="text-right text-sm tabular-nums text-ink-2">{formatMaybeNumber(getDisplayedRank(row, rank.sortKey, !!rank.search.trim(), index))}</span>
                        <span className="flex min-w-0 items-center gap-2 text-[15px]">
                          <b className="font-semibold tabular-nums">{row.stock_id ?? '--'}</b>
                          <span className="truncate" title={row.full_name ?? ''}>{row.name ?? '--'}</span>
                          <ChartLink row={row} className="pointer-events-auto -ml-1" />
                        </span>
                        <Score value={row.display_score} />
                        {rank.showFilterColumn ? <FilterMark row={row} /> : <span />}
                        <span className="col-span-3 col-start-2 flex flex-wrap gap-x-2.5 gap-y-0.5 sm:gap-x-4 text-[13px] text-ink-2">
                          {rank.metricColumns.map(column => (
                            <span key={column.key} className="flex gap-1.5">{column.type === 'pct' ? column.label : null}<MetricValue column={column} row={row} /></span>
                          ))}
                          {rank.isFilteredRankList && row.filter_days != null ? <span className="tabular-nums">濾網天數 {row.filter_days} 天</span> : null}
                          <span className="ml-auto"><RankChange row={row} /></span>
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
            {state ? null : <LoadMore rank={rank} />}
            <div className="h-16" />
          </div>
        </section>
        <aside className="hidden min-w-0 flex-1 overflow-y-auto px-8 pb-20 pt-6 lg:block xl:px-12">
          <PageLinks id={id} className="mb-6 justify-end" />
          {current && !state ? (
            <div className="max-w-[560px]"><StockDetail stock={current} rankNumber={current.base_rank}><MetricDetail rank={rank} row={current} /></StockDetail></div>
          ) : null}
        </aside>
      </div>
      <DetailDialog className="lg:hidden" selected={rank.selectedStock} onClose={() => rank.setSelectedStock(null)}>
        {rank.selectedStock ? <MetricDetail rank={rank} row={rank.selectedStock.data} /> : null}
      </DetailDialog>
    </div>
  )
}
