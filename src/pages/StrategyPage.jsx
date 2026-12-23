// src/pages/StrategyPage.jsx
import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import {
  Count, DetailDialog, PageLinks, RankTable, RegimeSwitch, SearchBox, SelectionLegend,
} from '../components/rank/rankParts.jsx'
import { pageDates } from '../components/rank/rankHelpers.js'
import { useRankList } from '../components/rank/useRankList.js'

const TEXT = {
  loadErrorPrefix: '讀取資料失敗：HTTP ',
  loadError: '讀取資料失敗',
  currentHoldingsRank: '目前持股排名',
  filteredRank: '條件篩選排名',
  marketRank: '市場總排名',
  strategyDataPage: '策略資料頁面',
  latestDate: '最新日期：',
  rebalanceBaseDate: '最近換倉日：',
  nextRebalanceDate: '預計下次換倉日：',
  strategyInfo: '策略說明',
  loading: '資料載入中...',
  verifyJsonPrefix: '請確認 ',
  verifyJsonSuffix: ' 已存在且格式正確。',
}

const STRATEGY_TITLES = {
  '1': '動態多因子策略',
  '2': '高息低波策略',
}

export default function StrategyPage() {
  const { id } = useParams()
  const isStrategy1 = id === '1'
  const isStrategy2 = id === '2'

  const [activeTab, setActiveTab] = useState('current_holdings_rank')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [regime, setRegime] = useState('bull')

  // ====================== 動態多因子（策略1） ======================
  useEffect(() => {
    if (!isStrategy1) return
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch('/result.json', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`${TEXT.loadErrorPrefix}${res.status}`)
        return await res.json()
      })
      .then((json) => {
        if (cancelled) return
        setData(json)
        // 預設檢視模式跟著系統判斷走（系統判斷熊市就直接開熊市模式）
        if (json?.regime_today === 'bear' || json?.regime_today === 'bull') {
          setRegime(json.regime_today)
        }
      })
      .catch((e) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : TEXT.loadError)
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [isStrategy1])

  // ====================== 高息低波（策略2） ======================
  useEffect(() => {
    if (!isStrategy2) return
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch('/result_2.json', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`${TEXT.loadErrorPrefix}${res.status}`)
        return await res.json()
      })
      .then((json) => {
        if (cancelled) return
        setData(json)
      })
      .catch((e) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : TEXT.loadError)
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [isStrategy2])

  const tabItems = useMemo(() => [
    { id: 'current_holdings_rank', label: TEXT.currentHoldingsRank },
    { id: 'filtered_rank', label: TEXT.filteredRank },
    { id: 'market_rank', label: TEXT.marketRank },
  ], [])

  const title = STRATEGY_TITLES[id] ?? `策略${id}`

  const rank = useRankList({
    title: tabItems.find(tab => tab.id === activeTab)?.label,
    rows: data?.[activeTab] ?? [],
    defaultSortKey: data?.default_sort_key,
    sortableFields: data?.sortable_fields,
    compareDate: data?.compare_date,
    strategyId: id,
    regime,
    systemRegime: isStrategy1 ? data?.regime_today : undefined,
  })
  const { scrollContainerRef, ...table } = rank

  return (
    <div className="font-biz flex h-dvh flex-col overflow-y-auto bg-white text-ink">
      <SiteHeader wide />
      <div className="shrink-0 px-4 pt-4 md:px-5 short:pt-2">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 short:gap-x-3">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold md:text-[22px]">{title}</h1>
            <dl className="mt-1 grid grid-cols-2 gap-x-5 gap-y-0.5 text-[13px] md:flex short:gap-x-3">
              {pageDates({ data, isStrategy1 }).map(item => (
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
      <div className="mt-2 flex shrink-0 gap-5 short:mt-0 border-b border-line px-4 md:gap-7 md:px-5" role="group" aria-label="排名類型">
        {tabItems.map(tab => (
          <button key={tab.id} type="button" aria-pressed={tab.id === activeTab} onClick={() => setActiveTab(tab.id)} className={`-mb-px h-11 whitespace-nowrap border-b-2 text-[15px] ${tab.id === activeTab ? 'border-brand font-semibold text-ink' : 'border-transparent text-ink-2 hover:text-ink'}`}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 md:px-5 short:py-1.5">
        {table.isMultiFactor ? <RegimeSwitch regime={regime} setRegime={setRegime} disabled={table.loading} className="w-full md:w-auto" /> : null}
        <SearchBox rank={table} className="flex-1 md:w-60 md:flex-none" />
        <Count rank={table} />
        <SelectionLegend rank={table} className="w-full md:ml-auto md:w-auto" />
      </div>
      <RankTable scrollRef={scrollContainerRef} rank={table} loading={loading} error={error} />
      <DetailDialog selected={table.selectedStock} onClose={() => table.setSelectedStock(null)} />
    </div>
  )
}
