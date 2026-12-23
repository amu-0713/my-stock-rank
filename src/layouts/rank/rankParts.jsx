import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { Check, ExternalLink, X } from 'lucide-react'
import {
  TEXT, formatMaybeNumber, formatPct, formatRankChange, formatScore, getDisplayedRank, tooltipTexts,
} from '../../components/useRankList.js'
import { selectedBg, sortColumns, sortMark } from './rankHelpers.js'

// 沿用原本的五段分級，改以淡底色加文字色表示
function scoreClass(value) {
  const n = Number(value)
  if (n >= 90) return 'bg-[#bf2a3a] text-white'
  if (n >= 80) return 'bg-[#f3c6cb] text-[#7d1522]'
  if (n >= 70) return 'bg-[#fbe9eb] text-[#a32230]'
  if (n >= 60) return 'bg-wash text-ink'
  return 'text-ink-2'
}

function pctClass(value) {
  if (value === null || value === undefined) return 'text-ink-2'
  const n = Number(value)
  if (n === 0) return 'text-brand'
  if (n >= 90) return 'font-semibold text-[#075f48]'
  if (n >= 80) return 'font-medium text-[#08775a]'
  if (n >= 70) return 'text-[#08775a]'
  if (n >= 60) return 'text-[#2d6b5a]'
  return 'text-ink-2'
}

const changeClass = type => ({ up: 'text-gain', down: 'text-loss', new: 'text-brand' }[type] ?? 'text-ink-2')

export function Score({ value, className = '' }) {
  return <span className={`inline-block min-w-12 rounded-sm px-1.5 py-0.5 text-center font-semibold tabular-nums ${scoreClass(value)} ${className}`}>{formatScore(value)}</span>
}

export function MetricValue({ column, row }) {
  if (column.type === 'pct') return <span className={`tabular-nums ${pctClass(row[column.key])}`}>{formatPct(row[column.key])}</span>
  return <span className="block truncate" title={row[column.key] ?? ''}>{row[column.key] ?? '--'}</span>
}

export function RankChange({ row }) {
  const change = formatRankChange(row.change_type, row.rank_change, row.prev_rank, row.base_rank)
  return (
    <span className="whitespace-nowrap tabular-nums">
      <span className={`font-medium ${changeClass(row.change_type)}`}>{change.mainLabel}</span>
      {change.detailLabel ? <span className="text-[13px] text-ink-2">{change.detailLabel}</span> : null}
    </span>
  )
}

export function FilterMark({ row }) {
  return row.passed_filter
    ? <Check size={18} strokeWidth={2.5} className="text-gain" aria-label="通過濾網" />
    : <X size={18} strokeWidth={2.5} className="text-loss" aria-label="未通過濾網" />
}

export function ChartLink({ row, className = '' }) {
  const symbol = `${row.market === '上櫃' ? 'TPEX' : 'TWSE'}:${row.stock_id}`
  return (
    <button
      type="button"
      onClick={event => {
        event.stopPropagation()
        window.open(`https://tw.tradingview.com/chart/?symbol=${encodeURIComponent(symbol)}`, '_blank')
      }}
      title="在 TradingView 查看圖表"
      aria-label={`在 TradingView 查看圖表 ${row.stock_id}`}
      className={`inline-flex h-8 w-7 shrink-0 items-center justify-center rounded text-brand hover:bg-line-soft ${className}`}
    >
      <ExternalLink size={14} />
    </button>
  )
}

export function PageLinks({ id, className = '' }) {
  const style = 'inline-flex h-11 items-center justify-center whitespace-nowrap rounded border border-line bg-white px-3 text-sm font-medium text-ink hover:border-ink md:h-9'
  return (
    <div className={`flex gap-2 ${className}`}>
      <Link to={`/strategy/${id}/info`} className={style}>策略說明</Link>
      <Link to={`/strategy/${id}/rebalance`} className={style}>換倉至今表現</Link>
    </div>
  )
}

export function RegimeSwitch({ regime, setRegime, disabled, className = '' }) {
  return (
    <div role="group" aria-label="牛熊模式" className={`flex h-11 rounded border border-line bg-white md:h-9 ${className}`}>
      {[['bull', '牛市模式', 'bg-gain'], ['bear', '熊市模式', 'bg-loss']].map(([value, label, active]) => (
        <button
          key={value}
          type="button"
          disabled={disabled}
          aria-pressed={regime === value}
          onClick={() => setRegime(value)}
          className={`flex-1 whitespace-nowrap px-3 text-sm disabled:opacity-60 ${regime === value ? `${active} font-medium text-white` : 'text-ink-2 hover:text-ink'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export function SearchBox({ rank, className = '' }) {
  return (
    <input
      type="search"
      value={rank.search}
      onChange={event => rank.setSearch(event.target.value)}
      placeholder="搜尋 2330 / 台積電"
      aria-label="搜尋 2330 / 台積電"
      className={`h-11 min-w-0 rounded border border-line bg-white px-3 text-base text-ink placeholder:text-ink-2 md:h-9 md:text-sm ${className}`}
    />
  )
}

export function Count({ rank }) {
  return <span className="whitespace-nowrap text-sm tabular-nums text-ink-2">共 {rank.sortedRows.length} 筆</span>
}

export function SelectionLegend({ rank, className = '' }) {
  if (rank.selectionTopN === null) return null
  return (
    <div className={`flex items-center gap-2 text-[13px] text-ink-2 ${className}`}>
      <span className={`h-3.5 w-3.5 shrink-0 border border-line ${rank.isBearSelection ? 'bg-[#fdeff0]' : 'bg-[#e8f5f0]'}`} />
      淺色底＝前 {rank.selectionTopN} 檔（換倉會入選）
    </div>
  )
}

export function LoadMore({ rank }) {
  if (!rank.isMarketRank || rank.displayedRows.length >= rank.sortedRows.length) return null
  return (
    <div className="sticky left-0 flex max-w-[100vw] justify-center py-6">
      <button type="button" onClick={rank.handleLoadMore} className="h-11 rounded border border-line bg-white px-5 text-sm font-medium text-ink hover:border-ink">
        載入更多（已顯示 {rank.displayedRows.length} / {rank.sortedRows.length} 筆）
      </button>
    </div>
  )
}

export function ListState({ rank, loading, error }) {
  if (error) return <div className="p-5 text-sm text-loss" role="alert">{error}</div>
  if (loading) return <div className="p-5 text-sm text-ink-2">資料載入中...</div>
  if (rank.loading) return <div className="p-5 text-sm text-ink-2">載入中...</div>
  if (rank.sortedRows.length === 0) return <div className="p-5 text-sm text-ink-2">{TEXT.empty}</div>
  return null
}

// 滿版資料表：固定表頭，排名與股票欄固定在左側
export function RankTable({ rank, scrollRef, loading, error }) {
  const template = [
    '52px', 'minmax(172px,1.7fr)', 'minmax(76px,1fr)',
    ...rank.metricColumns.map(column => (column.type === 'pct' ? 'minmax(76px,1fr)' : 'minmax(112px,1.2fr)')),
    'minmax(148px,1.4fr)', 'minmax(84px,.8fr)',
  ].join(' ')
  const grid = { gridTemplateColumns: template }
  const state = ListState({ rank, loading, error })
  const align = column => (column.type === 'text' ? 'justify-start pl-6 text-left' : 'justify-end text-right')
  const headCell = 'flex items-center bg-white px-2'

  return (
    <div ref={scrollRef} className="min-h-[320px] flex-1 overflow-auto overscroll-contain" tabIndex={0} role="region" aria-label={TEXT.rank}>
      <div role="table" className="min-w-[780px] text-sm text-ink [&>[role=row]]:pr-3">
        <div role="row" style={grid} className="sticky top-0 z-20 grid h-11 border-b border-line bg-white text-[13px] text-ink-2">
          <div role="columnheader" className={`${headCell} sticky left-0 z-10 justify-end`}>{TEXT.rank}</div>
          <div role="columnheader" className={`${headCell} sticky left-[52px] z-10 pl-4`}>{TEXT.stock}</div>
          {sortColumns(rank).map(column => {
            const active = rank.sortKey === column.key
            return (
              <div
                key={column.key}
                role="columnheader"
                aria-sort={active ? (rank.sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}
                className={`flex items-stretch ${align(column)}`}
              >
                {column.sortable ? (
                  <button type="button" title={tooltipTexts[column.key]} onClick={() => rank.handleSortChange(column.key)} className={`whitespace-nowrap px-2 -outline-offset-2 hover:text-ink ${active ? 'font-semibold text-ink' : ''}`}>
                    {column.label}{sortMark(rank, column.key)}
                  </button>
                ) : <span className="self-center px-2">{column.label}</span>}
              </div>
            )
          })}
          {rank.showFilterColumn ? <div role="columnheader" className={`${headCell} justify-center`}>濾網</div> : null}
        </div>

        {state ?? rank.displayedRows.map((row, index) => {
          const bg = selectedBg(rank, row)
          const open = () => rank.setSelectedStock({ data: row, rank: row.base_rank })
          const sticky = `sticky z-10 flex items-center self-stretch ${bg} group-hover:bg-wash`
          return (
            <div role="row" key={`${row.base_rank ?? index}-${row.stock_id}`} style={grid} className={`group grid h-12 items-center border-b border-line-soft md:h-11 ${bg} hover:bg-wash`}>
              <div role="cell" className={`${sticky} left-0 justify-end px-2 tabular-nums text-ink-2`}>
                {formatMaybeNumber(getDisplayedRank(row, rank.sortKey, !!rank.search.trim(), index))}
              </div>
              <div role="cell" className={`${sticky} left-[52px] min-w-0 gap-2 pl-4`}>
                <span className="w-10 shrink-0 font-semibold tabular-nums">{row.stock_id ?? '--'}</span>
                <span className="min-w-0 truncate" title={row.full_name ?? ''}>{row.name ?? '--'}</span>
                <ChartLink row={row} className="-ml-1" />
              </div>
              <div role="cell" className="flex justify-end px-0.5">
                <button type="button" onClick={open} title="-點擊顯示近五日分數走勢-" className="flex h-10 items-center hover:underline"><Score value={row.display_score} /></button>
              </div>
              {rank.metricColumns.map(column => (
                <div role="cell" key={column.key} className={`min-w-0 px-2 ${column.type === 'text' ? 'pl-8' : 'text-right'}`}><MetricValue column={column} row={row} /></div>
              ))}
              <div role="cell" className="px-2 text-right"><RankChange row={row} /></div>
              {rank.isFilteredRankList ? <div role="cell" className="px-2 text-right tabular-nums">{row.filter_days != null ? `${row.filter_days} 天` : '--'}</div> : null}
              {rank.showFilterColumn ? (
                <button type="button" role="cell" onClick={open} title={row.passed_filter ? '通過濾網' : '未通過濾網，點擊查看原因'} className="flex h-full items-center justify-center">
                  <FilterMark row={row} />
                </button>
              ) : null}
            </div>
          )
        })}
        {state ? null : <LoadMore rank={rank} />}
        <div className="h-16" />
      </div>
    </div>
  )
}

export function StockDetail({ stock, rankNumber, children }) {
  const history = stock.history ?? []
  const scores = history.map(item => item.score || 50)
  const min = Math.min(...scores) - 1
  const max = Math.max(...scores) + 1.5
  const points = history.map((item, index) => ({
    x: history.length > 1 ? 30 + (index / (history.length - 1)) * 440 : 250,
    y: 200 - ((item.score - min) / (max - min)) * 160,
    ...item,
  }))
  return (
    <div className="text-ink">
      <div className="text-xl font-semibold">{stock.name} ({stock.stock_id})</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-[32px] font-semibold leading-tight tabular-nums">{formatScore(stock.display_score)}</span>
        <span className="text-sm tabular-nums text-ink-2">(第 {rankNumber} 名)</span>
      </div>
      {children}
      {points.length > 0 ? (
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-semibold">最近 5 個交易日分數走勢</h3>
          <svg viewBox="0 0 500 240" className="mt-2 w-full" role="img" aria-label="最近 5 個交易日分數走勢">
            {[40, 80, 120, 160, 200].map(y => <line key={y} x1="0" x2="500" y1={y} y2={y} stroke="#e9edf1" />)}
            <polyline points={points.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#1f45c4" strokeWidth="2.5" />
            {points.map(p => (
              <g key={p.date}>
                <circle cx={p.x} cy={p.y} r="4.5" fill="#1f45c4" stroke="#fff" strokeWidth="2" />
                <text x={p.x} y={p.y - 13} textAnchor="middle" fontSize="16" fontWeight="600" fill="#0f1f33">{p.score.toFixed(1)}</text>
                <text x={p.x} y="230" textAnchor="middle" fontSize="15" fill="#4a5a70">{p.date.slice(5)}</text>
              </g>
            ))}
          </svg>
        </div>
      ) : null}
      {stock.passed_filter ? (
        <p className="mt-5 border-l-2 border-gain pl-3 text-sm text-gain">已通過選股條件</p>
      ) : stock.failed_conditions?.length > 0 ? (
        <div className="mt-5 border-l-2 border-loss pl-3 text-sm">
          <div className="font-semibold text-loss">未通過原因</div>
          <div className="mt-1 leading-relaxed">{stock.failed_conditions.join('、')}</div>
        </div>
      ) : null}
    </div>
  )
}

export function DetailDialog({ selected, onClose, className = '', children }) {
  useEffect(() => {
    if (!selected) return undefined
    const onKeyDown = event => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selected, onClose])
  if (!selected) return null
  return createPortal(
    <div className={`font-biz fixed inset-0 z-[100] flex items-end justify-center bg-ink/50 md:items-center ${className}`} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={selected.data.name} className="relative max-h-[90dvh] w-full overflow-y-auto rounded-t-md bg-white p-5 shadow-xl md:max-w-lg md:rounded-md md:p-6" onClick={event => event.stopPropagation()}>
        <button type="button" autoFocus onClick={onClose} aria-label="關閉" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded text-ink-2 hover:bg-wash hover:text-ink"><X size={20} /></button>
        <StockDetail stock={selected.data} rankNumber={selected.rank}>{children}</StockDetail>
      </div>
    </div>,
    document.body,
  )
}
