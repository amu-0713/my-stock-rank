// src/components/RankList.jsx
import { createPortal } from 'react-dom'
import {
  TEXT, STOCK_CELL_LAYOUT_CLASS, formatMaybeNumber, formatPct, formatRankChange, formatScore,
  getDisplayedRank, headerClassName, pctBadgeClass, scoreBadgeClass, sortIndicator, tooltipTexts, useRankList,
} from './useRankList.js'

function ScoreModal({ stock, rank, onClose }) {
  if (!stock?.history || stock.history.length === 0) return null

  const scoreValues = stock.history.map(item => item.score || 50)
  const minData = Math.min(...scoreValues)
  const maxData = Math.max(...scoreValues)
  const minScore = minData - 1
  const maxScore = maxData + 1.5
  const range = maxScore - minScore
  const vWidth = 500
  const vHeight = 260
  const pointsData = stock.history.map((item, i) => {
    const x = (i / (stock.history.length - 1)) * vWidth
    const clampedScore = Math.max(minScore, Math.min(maxScore, item.score))
    const y = vHeight - ((clampedScore - minScore) / range) * vHeight
    return { x, y, date: item.date, score: item.score }
  })
  const polylinePoints = pointsData.map(p => `${p.x},${p.y}`).join(' ')

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div className="relative bg-white rounded-3xl w-full max-w-lg landscape:max-md:max-w-[540px] landscape:max-md:flex shadow-2xl overflow-hidden pointer-events-auto mx-4" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="hidden landscape:max-md:block absolute top-3 right-3 z-50 p-2 text-gray-400 hover:text-zinc-900 bg-white/80 backdrop-blur-sm rounded-full transition-colors">✕</button>

        <div className="hidden landscape:max-md:flex landscape:max-md:flex-col landscape:max-md:w-[38%] p-6 landscape:max-md:p-4 border-r">
          <div className="flex justify-between items-start">
            <div>
              <div className="font-bold text-2xl landscape:max-md:text-lg text-zinc-900 leading-tight landscape:max-md:pr-4">
                {stock.name} ({stock.stock_id})
              </div>
              <div className="flex items-baseline gap-2 mt-2 landscape:max-md:mt-1">
                <span className="text-4xl landscape:max-md:text-2xl font-bold text-blue-600">
                  {formatScore(stock.display_score)}
                </span>
                <span className="text-base landscape:max-md:text-xs font-medium text-zinc-500 tabular-nums">
                  (第 {rank} 名)
                </span>
              </div>
            </div>
          </div>

          {stock.passed_filter ? (
            <div className="mt-auto rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-600">已通過選股條件</div>
          ) : (
            stock.failed_conditions && stock.failed_conditions.length > 0 && (
              <div className="mt-auto rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
                <div className="font-bold mb-0.5">未通過原因</div>
                <div className="leading-relaxed">{stock.failed_conditions.join('、')}</div>
              </div>
            )
          )}
        </div>

        <div className="w-full landscape:max-md:w-[62%]">
          <div className="p-6 border-b landscape:max-md:hidden">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-bold text-2xl text-zinc-900">{stock.name} ({stock.stock_id})</div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-bold text-blue-600">
                    {formatScore(stock.display_score)}
                  </span>
                  <span className="text-lg font-medium text-zinc-500 tabular-nums">
                    (第 {rank} 名)
                  </span>
                </div>
              </div>
              <button onClick={onClose} className="p-2 text-gray-400 hover:text-zinc-900 transition-colors">✕</button>
            </div>
          </div>

          <div className="p-6 landscape:max-md:p-4">
            <div className="text-sm font-bold text-zinc-500 mb-6 landscape:max-md:mb-2 uppercase tracking-wider landscape:max-md:text-xs">最近 5 個交易日分數走勢</div>

            <div className="relative h-[280px] landscape:max-md:h-[180px] w-full border border-zinc-100 rounded-2xl bg-zinc-50/50 p-4 landscape:max-md:p-2">
              <svg viewBox={`0 0 ${vWidth} ${vHeight}`} className="w-full h-full overflow-visible">
                {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
                  const y = vHeight * p
                  return <line key={i} x1="0" y1={y} x2={vWidth} y2={y} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" />
                })}

                <polyline points={polylinePoints} fill="none" stroke="#8b5cf6" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />

                {pointsData.map((p, i) => (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r="7" fill="#8b5cf6" stroke="#ffffff" strokeWidth="3" />
                    <text x={p.x} y={p.y - 18} textAnchor="middle" className="text-[18px] font-black tabular-nums" style={{ fill: '#4b5563', paintOrder: 'stroke', stroke: '#ffffff', strokeWidth: '4px', strokeLinejoin: 'round' }}>{p.score.toFixed(1)}</text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex justify-between mt-4 landscape:max-md:mt-2 text-sm landscape:max-md:text-xs text-zinc-500 font-bold px-2">
              {stock.history.map((item, i) => <div key={i}>{item.date.slice(5)}</div>)}
            </div>

            <div className="landscape:max-md:hidden">
              {stock.passed_filter ? (
                <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">已通過選股條件</div>
              ) : (
                stock.failed_conditions && stock.failed_conditions.length > 0 && (
                  <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                    <div className="font-bold mb-1">未通過原因</div>
                    <div>{stock.failed_conditions.join('、')}</div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default function RankList(props) {
  const { title, regime, setRegime } = props
  const {
    isFilteredRankList, showFilterColumn, isMarketRank, isMultiFactor, isBearSelection, selectionTopN, gridCols, minWidth, changeHeaderText, sortKey, sortDirection, selectedStock, setSelectedStock, search, setSearch, loading, scrollContainerRef, metricColumns, allowedSortableFields, sortedRows, displayedRows, handleLoadMore, handleSortChange, isRowSelected,
  } = useRankList(props)

  return (
    <div className={`isolate flex h-full min-h-0 landscape:max-md:h-screen landscape:max-md:min-h-screen flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm max-w-[960px] mx-auto ${!!selectedStock ? 'pointer-events-none' : ''}`}>
      <div className="z-40 border-b border-zinc-200 bg-white">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-3 shadow-sm landscape:max-md:pl-5 landscape:max-md:pr-3 landscape:max-md:py-2">
          <div className="flex items-center gap-4">
            <div className="text-sm font-semibold text-zinc-900">{title}</div>


 {isMultiFactor && (
  <button
    onClick={() => setRegime(prev => (prev === 'bull' ? 'bear' : 'bull'))}
    disabled={loading}
    className={`flex items-center gap-1.5 rounded-2xl border transition-all shadow-sm disabled:opacity-50
      ${regime === 'bull' 
        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' 
        : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
      }
      px-4 py-1.5 text-sm
      landscape:max-md:px-3 landscape:max-md:py-1 landscape:max-md:text-xs
      hidden md:flex landscape:max-md:flex`}
  >
    {regime === 'bull' ? (
      <>
        <span className="text-base landscape:max-md:text-sm">📈</span>
        <span className="font-medium">牛市模式</span>
      </>
    ) : (
      <>
        <span className="text-base landscape:max-md:text-sm">📉</span>
        <span className="font-medium">熊市模式</span>
      </>
    )}
    {loading && (
      <div className="animate-spin h-3 w-3 border-2 border-zinc-400 border-t-transparent rounded-full"></div>
    )}
  </button>
)}

{selectionTopN !== null && (
  <div className="hidden items-center gap-1.5 text-xs text-zinc-500 sm:flex">
    <span className={`inline-block h-2.5 w-2.5 rounded-full ${isBearSelection ? 'bg-rose-200' : 'bg-emerald-200'}`} />
    淺色底＝前 {selectionTopN} 檔（換倉會入選）
  </div>
)}
          </div>

          <div className="flex items-center gap-3">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="搜尋 2330 / 台積電"
              className="h-8 w-48 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-700 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 landscape:max-md:h-7 landscape:max-md:w-40 landscape:max-md:px-2"
            />

            <div className="text-xs text-zinc-500">
              共 {sortedRows.length} 筆
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto -webkit-overflow-scrolling-touch" ref={scrollContainerRef}>
        <div className={`${minWidth}`}>
          {loading ? (
            <div className="flex flex-col items-center justify-center h-96 text-zinc-500">
              <div className="animate-spin h-8 w-8 border-4 border-zinc-300 border-t-zinc-600 rounded-full mb-4"></div>
              <div className="text-sm font-medium">載入中...</div>
            </div>
          ) : (
            <>
              <div className={`sticky top-0 z-10 grid ${gridCols} items-center gap-1 border-b border-zinc-200 bg-white px-4 py-4 text-sm font-semibold text-zinc-600 shadow-sm landscape:max-md:px-3 landscape:max-md:py-1 landscape:max-md:max-h-[52px] landscape:max-md:min-h-[52px]`}>    
                <div className="flex min-h-[52px] items-center justify-center text-center landscape:max-md:min-h-[40px]">{TEXT.rank}</div>

                <div className={`${STOCK_CELL_LAYOUT_CLASS} min-h-[52px] text-left landscape:max-md:min-h-[40px]`}>
                  <div className="col-span-2 self-center justify-self-start text-left">{TEXT.stock}</div>
                </div>

                <button
                  type="button"
                  className={headerClassName(allowedSortableFields.has('score'), sortKey === 'score')}
                  onClick={() => handleSortChange('score')}
                >
                  <span>{TEXT.score}</span>
                  <span className="text-xs">{sortIndicator(sortDirection, sortKey === 'score')}</span>
                </button>

                {metricColumns.map(column => {
                  const tooltipKey = column.key
                  const tooltip = tooltipTexts[tooltipKey] || ''

                  if (!column.sortable) {
                    return (
                      <div key={column.key} className="flex min-h-[52px] items-center justify-center text-center landscape:max-md:min-h-[40px]" title={tooltip}>
                        {column.label}
                      </div>
                    )
                  }
                  return (
                    <button
                      key={column.key}
                      type="button"
                      className={headerClassName(allowedSortableFields.has(column.key), sortKey === column.key)}
                      onClick={() => handleSortChange(column.key)}
                      title={tooltip}
                    >
                      <span>{column.label}</span>
                      <span className="text-xs">{sortIndicator(sortDirection, sortKey === column.key)}</span>
                    </button>
                  )
                })}

                <button
                  type="button"
                  className={headerClassName(allowedSortableFields.has('rank_change'), sortKey === 'rank_change')}
                  onClick={() => handleSortChange('rank_change')}
                >
                  <span className="whitespace-nowrap text-center">{changeHeaderText}</span>
                  <span className="text-xs">{sortIndicator(sortDirection, sortKey === 'rank_change')}</span>
                </button>

                {isFilteredRankList && (
                  <button
                    type="button"
                    className={`${headerClassName(allowedSortableFields.has('filter_days'), sortKey === 'filter_days')} text-xs md:text-sm leading-tight touch-manipulation`}
                    onClick={() => handleSortChange('filter_days')}
                  >
                    <span className="whitespace-nowrap">{TEXT.filterDays}</span>
                    <span className="text-[10px] md:text-xs block md:inline-block mt-0.5 md:mt-0 md:ml-0.5">
                      {sortIndicator(sortDirection, sortKey === 'filter_days')}
                    </span>
                  </button>
                )}
                {showFilterColumn && (
                  <div className="flex min-h-[52px] items-center justify-center text-center">
                    濾網
                  </div>
                )}
              </div>

              <div className="divide-y divide-zinc-100">
                {displayedRows.map((row, index) => {
                  const rankChange = formatRankChange(row.change_type, row.rank_change, row.prev_rank, row.base_rank)
                  const isSearching = !!search.trim()
                  const displayedRank = getDisplayedRank(row, sortKey, isSearching, index)
                  // 依「分數排名」（base_rank）判斷是否入選，跟目前畫面用哪個欄位排序無關；
                  // 高息低波要另外套金融股上限，不能單純看 base_rank
                  const isSelected = isRowSelected(row)
                  const selectionBgClass = isSelected
                    ? (isBearSelection ? 'bg-rose-50/70 hover:bg-rose-50' : 'bg-emerald-50/70 hover:bg-emerald-50')
                    : 'hover:bg-zinc-50'

                  return (
                    <div
                      key={`${row.base_rank ?? index}-${row.stock_id}`}
                      className={`grid ${gridCols} items-center gap-1 px-4 py-4 ${selectionBgClass} landscape:max-md:px-3 landscape:max-md:py-2`}
                    >
                      <div className="text-center text-sm font-semibold tabular-nums">
                        {formatMaybeNumber(displayedRank)}
                      </div>

                      {/* ==================== 股票名稱 + TradingView 圖示（已修正上櫃/上市網址） ==================== */}
                      <div className={`${STOCK_CELL_LAYOUT_CLASS} text-left text-sm tabular-nums`}>
                        <span className="font-bold text-zinc-900">{row.stock_id ?? '--'}</span>
                        
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="min-w-0 truncate font-normal" title={row.full_name ?? ''}>
                            {row.name ?? '--'}
                          </span>

                          {/* TradingView 小圖示（點擊直接開啟，hover 顯示提示） */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              
                              // 直接開啟，不再跳確認視窗
                              const prefix = row.market === '上櫃' ? 'TPEX' : 'TWSE'
                              const symbol = `${prefix}:${row.stock_id}`
                              
                              window.open(
                                `https://tw.tradingview.com/chart/?symbol=${encodeURIComponent(symbol)}`,
                                '_blank'
                              )
                            }}
                            className="flex-shrink-0 p-0.5 rounded hover:bg-zinc-100 active:bg-zinc-200 transition-colors"
                            title="在 TradingView 查看圖表"
                          >
                            <svg 
                              xmlns="http://www.w3.org/2000/svg" 
                              className="w-3.5 h-3.5 text-[#2962FF]" 
                              fill="none" 
                              viewBox="0 0 24 24" 
                              stroke="currentColor"
                              strokeWidth={2.5}
                            >
                              <path 
                                strokeLinecap="round" 
                                strokeLinejoin="round" 
                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" 
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                      {/* ============================================================ */}

                      <div 
                        className="text-center text-sm tabular-nums cursor-pointer" 
                        onClick={() => setSelectedStock({ data: row, rank: row.base_rank })}
                        title="-點擊顯示近五日分數走勢-"
                      >
                        <span className={scoreBadgeClass(row.display_score)}>
                          {formatScore(row.display_score)}
                        </span>
                      </div>

                      {metricColumns.map(column => (
                        <div key={column.key} className="text-center text-sm tabular-nums">
                          {column.type === 'pct' ? (
                            <span className={`${pctBadgeClass(row[column.key])} opacity-80`}>
                              {formatPct(row[column.key])}
                            </span>
                          ) : (
                            <span 
                              className={`inline-block max-w-full truncate text-zinc-700 ${
                                column.key === 'industry' ? "font-['Microsoft_JhengHei'] font-semibold" : ""
                              }`} 
                              title={row[column.key] ?? ''}
                            >
                              {row[column.key] ?? '--'}
                            </span>
                          )}
                        </div>
                      ))}

                      <div className={`flex flex-col items-center justify-center text-sm font-semibold tabular-nums ${rankChange.className} min-h-[52px] landscape:max-md:min-h-[40px]`}>
                        <div>{rankChange.mainLabel}</div>
                        {rankChange.detailLabel && (
                          <div className="text-xs text-zinc-500 mt-0.5">
                            {rankChange.detailLabel}
                          </div>
                        )}
                      </div>

                      {isFilteredRankList && (
                        <div className="flex items-center justify-center text-center text-sm tabular-nums font-medium text-zinc-700">
                          {row.filter_days != null ? `${row.filter_days} 天` : '--'}
                        </div>
                      )}

                      {showFilterColumn && (
                        <button
                          type="button"
                          className="flex min-h-[52px] items-center justify-center rounded-xl hover:bg-zinc-100 landscape:max-md:min-h-[40px]"
                          onClick={() => setSelectedStock({ data: row, rank: row.base_rank })}
                          title={row.passed_filter ? '通過濾網' : '未通過濾網，點擊查看原因'}
                        >
                          {row.passed_filter ? (
                            <span className="text-xl font-black text-emerald-600">✔</span>
                          ) : (
                            <span className="text-xl font-black text-rose-500">✖</span>
                          )}
                        </button>
                      )}
                    </div>
                  )
                })}

                {sortedRows.length === 0 && (
                  <div className="p-8 text-center text-sm text-zinc-500">
                    {TEXT.empty}
                  </div>
                )}
              </div>

              {isMarketRank && displayedRows.length < sortedRows.length && (
                <div className="flex justify-center py-8 border-t">
                  <button
                    onClick={handleLoadMore}
                    className="px-8 py-3 bg-white border border-zinc-300 hover:border-zinc-400 text-zinc-700 font-medium rounded-2xl transition-colors flex items-center gap-2 shadow-sm"
                  >
                    載入更多（已顯示 {displayedRows.length} / {sortedRows.length} 筆）
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectedStock && (
        <ScoreModal 
          stock={selectedStock.data} 
          rank={selectedStock.rank} 
          onClose={() => setSelectedStock(null)} 
        />
      )}
    </div>
  )
}
