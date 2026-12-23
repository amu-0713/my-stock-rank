// 排行榜的資料載入、排序、搜尋與入選判斷。版面元件只負責呈現。
import { useEffect, useMemo, useState, useRef } from 'react'

export const TEXT = {
  totalPrefix: '共 ',
  totalSuffix: ' 筆',
  rank: '排名',
  stock: '股票',
  score: '分數',
  change: '變動',
  filterDays: '濾網天數',
  empty: '目前沒有資料',
}

export function formatMaybeNumber(value) {
  if (value === null || value === undefined) return '--'
  const n = typeof value === 'number' ? value : Number(value)
  if (Number.isFinite(n)) return n.toLocaleString('zh-TW')
  return String(value)
}

export function formatPct(value) {
  if (value === null || value === undefined) return '--'
  const n = typeof value === 'number' ? value : Number(value)
  if (n === 0) return 'N/A'
  if (!Number.isFinite(n)) return '--'
  return `${n.toFixed(1)}%`
}

export function formatScore(value) {
  if (value === null || value === undefined) return '--'
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return '--'
  return n.toFixed(1)
}

function formatCompareDate(value) {
  if (typeof value !== 'string') return null
  const match = value.match(/^(\d{4})-(\d{2})-(\d{3})$/)
  if (!match) return null
  return `${match[2]}/${match[3]}`
}

export function scoreBadgeClass(value) {
  const n = typeof value === 'number' ? value : Number(value)
  const base = 'inline-flex min-w-[64px] items-center justify-center rounded-full px-2 py-1 text-base font-semibold tabular-nums cursor-pointer hover:underline'
  if (!Number.isFinite(n)) return `${base} bg-gray-200 text-gray-700`
  if (n >= 90) return `${base} bg-red-600 text-white`
  if (n >= 80) return `${base} bg-red-400 text-white`
  if (n >= 70) return `${base} bg-red-100 text-red-700`
  if (n >= 60) return `${base} bg-gray-200 text-gray-700`
  return `${base} bg-gray-100 text-gray-400`
}

export function pctBadgeClass(value) {
  const n = typeof value === 'number' ? value : Number(value)
  const base = 'inline-flex min-w-[64px] items-center justify-center rounded-full px-2 py-1 text-sm font-medium tabular-nums'

  if (n === 0) return `${base} bg-sky-200 text-sky-800`
  if (!Number.isFinite(n)) return `${base} bg-gray-200 text-gray-700`
  if (n >= 90) return `${base} bg-green-600 text-white`
  if (n >= 80) return `${base} bg-green-500 text-white`
  if (n >= 70) return `${base} bg-green-300 text-green-900`
  if (n >= 60) return `${base} bg-green-200 text-green-800`

  return `${base} bg-gray-200 text-gray-700`
}

export function formatRankChange(changeType, rankChange, prevRank, nextRank) {
  const parsedChange = typeof rankChange === 'number' ? rankChange : Number(rankChange)
  const safeChange = Number.isFinite(parsedChange) ? Math.abs(parsedChange) : null
  const parsedPrevRank = typeof prevRank === 'number' ? prevRank : Number(prevRank)
  const parsedNextRank = typeof nextRank === 'number' ? nextRank : Number(nextRank)
  const rankRange = Number.isFinite(parsedPrevRank) && Number.isFinite(parsedNextRank) ? `（${parsedPrevRank}→${parsedNextRank}）` : null

  switch (changeType) {
    case 'up':
      return { mainLabel: safeChange === null ? '▲' : `▲ ${safeChange}`, detailLabel: rankRange, className: 'text-emerald-600' }
    case 'down':
      return { mainLabel: safeChange === null ? '▼' : `▼ ${safeChange}`, detailLabel: rankRange, className: 'text-rose-600' }
    case 'flat':
      return { mainLabel: '=', detailLabel: '（維持）', className: 'text-zinc-600 text-base font-bold' }
    case 'new':
      return { mainLabel: 'NEW', detailLabel: null, className: 'text-sky-600' }
    default:
      return { mainLabel: '--', detailLabel: null, className: 'text-zinc-500' }
  }
}

export function getDisplayedRank(row, sortKey, isSearching, currentIndex) {
  if (isSearching) return row.base_rank
  return currentIndex + 1
}

export const tooltipTexts = {
  rs_pct: `RS（相對強度指標）\n股票相對於大盤的近期表現排名\n排名越高代表近期表現越強勢\n-點擊排序-`,
  peg_pct: `PEG（本益成長比）\n成長股的估值合理性排名\n排名越高代表成長價值越佳\n-點擊排序-`,
  corr_pct: `CORR（市場相關性）\n股票與大盤的相關程度排名\n排名越高代表獨立性，分散風險效果越好\n-點擊排序-`,
  dd_pct: `DD（下行風險）\n股票短期下跌波動風險排名\n排名越高代表風險控制能力越佳\n-點擊排序-`,
  std_pct: `STD（波動度排名）\n股票短期股價波動穩定度排名\n排名越高代表股價越穩定\n-點擊排序-`,
  dy_pct: `DY（預估殖利率排名）\n股票之預估股利殖利率排名\n排名越高代表股息回報率預期越高\n-點擊排序-`
}

const DEFAULT_SORT_KEY = 'score'
const DEFAULT_SORT_DIRECTION = 'desc'
const SORTABLE_FIELD_SET_BY_STRATEGY = {
  '1': new Set(['score', 'rs_pct', 'peg_pct', 'dd_pct', 'rank_change', 'filter_days']),
  '2': new Set(['score', 'std_pct', 'dy_pct', 'rank_change', 'filter_days']),
}
export const STOCK_CELL_LAYOUT_CLASS = 'grid grid-cols-[52px_minmax(0,1fr)] gap-1.5 md:grid-cols-[72px_minmax(0,1fr)] md:gap-3 landscape:max-md:grid-cols-[64px_minmax(0,1fr)] landscape:max-md:gap-0 items-center'

// 動態多因子牛熊選股上限：換倉時牛市選前16檔、熊市選前5檔，
// 要跟 scripts/generate_dynamic_factor.py 的 N_BULL_HOLDINGS / N_BEAR_HOLDINGS 保持一致。
const DYNAMIC_FACTOR_TOP_N = { bull: 16, bear: 5 }
// 高息低波沒有牛熊模式，選股上限固定，要跟 scripts/generate_high_div_low_vol.py 的 max_holdings 保持一致。
const HIGH_DIV_TOP_N = 12
// 高息低波選股會限制金融股上限（超過上限的金融股會被跳過，往後遞補非金融股），
// 要跟 scripts/generate_high_div_low_vol.py 的 max_financial 保持一致，純粹按分數排名前12不會準。
const HIGH_DIV_MAX_FINANCIAL = 4
const HIGH_DIV_INDUSTRY_KEYWORD = '金融'

// 依分數排名（base_rank 順序）+ 金融股上限，模擬「如果現在換倉，實際會選出哪幾檔」，
// 邏輯要跟 scripts/generate_high_div_low_vol.py 的 fixed_hold_ids 組裝邏輯一致。
function computeHighDivSelection(rows, topN, maxFinancial) {
  const ordered = [...rows].sort((a, b) => (a?.base_rank ?? Infinity) - (b?.base_rank ?? Infinity))
  const selected = new Set()
  let finCount = 0
  for (const row of ordered) {
    if (selected.size >= topN) break
    const isFin = typeof row?.industry === 'string' && row.industry.includes(HIGH_DIV_INDUSTRY_KEYWORD)
    if (isFin) {
      if (finCount < maxFinancial) {
        selected.add(row.stock_id)
        finCount += 1
      }
    } else {
      selected.add(row.stock_id)
    }
  }
  if (selected.size < topN) {
    for (const row of ordered) {
      if (selected.size >= topN) break
      if (!selected.has(row.stock_id)) selected.add(row.stock_id)
    }
  }
  return selected
}

function getSortableFieldSet(strategyId) {
  return SORTABLE_FIELD_SET_BY_STRATEGY[strategyId] ?? SORTABLE_FIELD_SET_BY_STRATEGY['1']
}

function normalizeSortKey(sortKey, sortableFields, sortableFieldSet) {
  if (typeof sortKey === 'string' && sortableFieldSet.has(sortKey) && (!Array.isArray(sortableFields) || sortableFields.includes(sortKey))) {
    return sortKey
  }
  return DEFAULT_SORT_KEY
}

function parseSortValue(value) {
  if (value === null || value === undefined) return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function compareRows(a, b, sortKey, sortDirection) {
  const left = parseSortValue(a?.[sortKey])
  const right = parseSortValue(b?.[sortKey])

  if (left === null && right === null) {
    return (parseSortValue(a?.base_rank) ?? Number.MAX_SAFE_INTEGER) - (parseSortValue(b?.base_rank) ?? Number.MAX_SAFE_INTEGER)
  }
  if (left === null) return 1
  if (right === null) return -1
  if (left !== right) return sortDirection === 'asc' ? left - right : right - left
  return (parseSortValue(a?.base_rank) ?? Number.MAX_SAFE_INTEGER) - (parseSortValue(b?.base_rank) ?? Number.MAX_SAFE_INTEGER)
}

export function headerClassName(isClickable, isActive) {
  const base = 'flex min-h-[52px] landscape:max-md:min-h-[40px] h-full flex-col items-center justify-center bg-transparent px-1 landscape:max-md:py-0.5 py-1 text-center leading-tight transition-colors'
  if (!isClickable) return base
  return `${base} cursor-pointer select-none ${isActive ? 'text-zinc-900' : 'hover:text-zinc-900'}`
}

export function sortIndicator(sortDirection, isActive) {
  if (!isActive) return '< >'
  if (sortDirection === 'new') return 'NEW'
  return sortDirection === 'asc' ? '^' : 'v'
}

export function useRankList({
  title,
  rows: initialRows,
  defaultSortKey,
  sortableFields,
  compareDate,
  strategyId = '1',
  regime,
  setRegime,
  systemRegime,
}) {
  const isFilteredRankList = title === '條件篩選排名'
  const showFilterColumn = !isFilteredRankList
  const isMarketRank = title === '市場總排名'
  const isMultiFactor = strategyId === '1'
  const isHighDividend = strategyId === '2'

  // 條件篩選排名：標出「若現在換倉會入選」的前 N 檔（淺色底）
  // 動態多因子依「系統判斷」的牛熊是 16 / 5 檔（換倉時實際用的是系統判斷，不是畫面上手動切的檢視模式；
  // 沒有系統判斷資料時才退回檢視模式）；高息低波沒有牛熊模式，固定前 12 檔
  // （跟 scripts/generate_high_div_low_vol.py 的 max_holdings 保持一致）。
  const selectionRegime = (systemRegime === 'bear' || systemRegime === 'bull') ? systemRegime : regime
  const isBearSelection = selectionRegime === 'bear'
  const selectionTopN = !isFilteredRankList
    ? null
    : isMultiFactor
      ? DYNAMIC_FACTOR_TOP_N[isBearSelection ? 'bear' : 'bull']
      : isHighDividend
        ? HIGH_DIV_TOP_N
        : null

  const sortableFieldSet = useMemo(() => getSortableFieldSet(strategyId), [strategyId])

  const gridCols = isFilteredRankList 
  ? 'grid-cols-[60px_minmax(95px,135px)_68px_85px_85px_85px_100px_75px] landscape:md:grid-cols-[60px_minmax(95px,170px)_85px_85px_85px_85px_100px_75px] md:grid-cols-[60px_minmax(95px,170px)_85px_85px_85px_85px_100px_75px]' 
  : showFilterColumn 
    ? 'grid-cols-[60px_minmax(95px,135px)_68px_85px_85px_85px_100px_60px] landscape:md:grid-cols-[60px_minmax(95px,170px)_85px_85px_85px_85px_100px_60px] md:grid-cols-[60px_minmax(95px,170px)_85px_85px_85px_85px_100px_60px]' 
    : 'grid-cols-[64px_minmax(150px,220px)_85px_85px_85px_85px_160px]'

  const minWidth = (isFilteredRankList || showFilterColumn) ? 'min-w-[830px]' : 'min-w-[720px]'

  const formattedCompareDate = formatCompareDate(compareDate)
  const changeHeaderText = formattedCompareDate === null ? `${TEXT.change}（vs 上週）` : `${TEXT.change}（vs ${formattedCompareDate}）`

  const normalizedDefaultSortKey = useMemo(() => normalizeSortKey(defaultSortKey, sortableFields, sortableFieldSet), [defaultSortKey, sortableFields, sortableFieldSet])

  const [sortKey, setSortKey] = useState(normalizedDefaultSortKey)
  const [sortDirection, setSortDirection] = useState(DEFAULT_SORT_DIRECTION)
  const [selectedStock, setSelectedStock] = useState(null)
  const [search, setSearch] = useState('')

  const [currentData, setCurrentData] = useState(null)
  const [loading, setLoading] = useState(false)

  // ====================== 新增：捲動容器 ref ======================
  const scrollContainerRef = useRef(null)

  // ====================== 新增：切換 Tab 時自動重置捲動到最上方 ======================
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0
    }
  }, [title])

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        let file = '/result.json'
        if (isHighDividend) file = '/result_2.json'
        else if (isMultiFactor && regime === 'bear') file = '/result_bear.json'
        const response = await fetch(file)
        if (!response.ok) throw new Error('無法載入資料')
        const jsonData = await response.json()
        setCurrentData(jsonData)
      } catch (error) {
        console.error('載入排名資料失敗', error)
        setCurrentData(null)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [regime, isMultiFactor, isHighDividend])

  const getRankList = (data) => {
    if (!data) return []
    if (title === '市場總排名') return data.market_rank || []
    if (title === '條件篩選排名') return data.filtered_rank || []
    if (title === '目前持股排名') return data.current_holdings_rank || []
    return []
  }

  const rows = useMemo(() => getRankList(currentData) || initialRows || [], [currentData, initialRows, title])

  // 動態多因子「條件篩選排名」淺色底：入選名單固定用「系統判斷」那一份排名的前 N 檔（依股票代號），
  // 手動切換牛熊只改變排名順序，淺色底的那幾檔股票不會跟著換。
  const multiFactorSelectionKey = (isFilteredRankList && isMultiFactor && selectionTopN !== null)
    ? `${isBearSelection ? '/result_bear.json' : '/result.json'}|${selectionTopN}`
    : null
  const [multiFactorSelection, setMultiFactorSelection] = useState({ key: null, ids: null })
  useEffect(() => {
    if (!multiFactorSelectionKey) return
    let cancelled = false
    const [file, topNText] = multiFactorSelectionKey.split('|')
    const topN = Number(topNText)
    fetch(file)
      .then(res => {
        if (!res.ok) throw new Error('無法載入資料')
        return res.json()
      })
      .then(json => {
        if (cancelled) return
        const list = Array.isArray(json?.filtered_rank) ? json.filtered_rank : []
        const ids = new Set(
          list
            .filter(row => Number.isFinite(row?.base_rank) && row.base_rank <= topN)
            .map(row => row.stock_id)
        )
        setMultiFactorSelection({ key: multiFactorSelectionKey, ids })
      })
      .catch(error => console.error('載入入選名單失敗', error))
    return () => { cancelled = true }
  }, [multiFactorSelectionKey])
  const multiFactorSelectionIds = multiFactorSelectionKey && multiFactorSelection.key === multiFactorSelectionKey
    ? multiFactorSelection.ids
    : null

  // 高息低波「條件篩選排名」淺色底要考慮金融股上限，不能單純用分數排名前12檔
  const highDivSelectionIds = useMemo(() => {
    if (!(isFilteredRankList && isHighDividend)) return null
    return computeHighDivSelection(rows, HIGH_DIV_TOP_N, HIGH_DIV_MAX_FINANCIAL)
  }, [isFilteredRankList, isHighDividend, rows])

  const metricColumns = useMemo(() => {
    if (isMultiFactor) {
      return [
        { key: 'rs_pct', label: 'RS', sortable: true, type: 'pct' },
        { key: regime === 'bull' ? 'peg_pct' : 'corr_pct', label: regime === 'bull' ? 'PEG' : 'CORR', sortable: true, type: 'pct' },
        { key: 'dd_pct', label: 'DD', sortable: true, type: 'pct' },
      ]
    } else if (isHighDividend) {
      return [
        { key: 'std_pct', label: 'STD', sortable: true, type: 'pct' },
        { key: 'dy_pct', label: 'DY', sortable: true, type: 'pct' },
        { key: 'industry', label: '產業', sortable: false, type: 'text' },
      ]
    }
    return []
  }, [isMultiFactor, isHighDividend, regime])

  const allowedSortableFields = useMemo(() => {
    const base = Array.isArray(sortableFields) && sortableFields.length > 0
      ? new Set(sortableFields)
      : new Set(getSortableFieldSet(strategyId))
    base.add('corr_pct')
    base.add('peg_pct')
    return base
  }, [sortableFields, strategyId])

  const [visibleCount, setVisibleCount] = useState(200)

  useEffect(() => {
    setSortKey(normalizedDefaultSortKey)
    setSortDirection(DEFAULT_SORT_DIRECTION)
    if (isMarketRank) setVisibleCount(200)
  }, [normalizedDefaultSortKey, isMarketRank, title, regime])

  const filteredRows = useMemo(() => {
    const safeRows = Array.isArray(rows) ? rows : []
    const keyword = search.trim().toLowerCase()
    if (!keyword) return safeRows
    return safeRows.filter(row => {
      const stockId = String(row?.stock_id ?? '').toLowerCase()
      const name = String(row?.name ?? '').toLowerCase()
      const fullName = String(row?.full_name ?? '').toLowerCase()
      return stockId.includes(keyword) || name.includes(keyword) || fullName.includes(keyword)
    })
  }, [rows, search])

  const sortedRows = useMemo(() => {
    const safeRows = Array.isArray(filteredRows) ? filteredRows : []
    const activeSortKey = normalizeSortKey(sortKey, [...allowedSortableFields], allowedSortableFields)

    if (isFilteredRankList && activeSortKey === 'rank_change' && sortDirection === 'new') {
      return [...safeRows].sort((a, b) => {
        const leftIsNew = a?.change_type === 'new'
        const rightIsNew = b?.change_type === 'new'
        if (leftIsNew !== rightIsNew) return leftIsNew ? -1 : 1
        if (!leftIsNew && !rightIsNew) {
          const rankChangeCompare = compareRows(a, b, 'rank_change', 'desc')
          if (rankChangeCompare !== 0) return rankChangeCompare
        }
        return (parseSortValue(a?.base_rank) ?? Number.MAX_SAFE_INTEGER) - (parseSortValue(b?.base_rank) ?? Number.MAX_SAFE_INTEGER)
      })
    }
    return [...safeRows].sort((a, b) => compareRows(a, b, activeSortKey, sortDirection))
  }, [allowedSortableFields, isFilteredRankList, filteredRows, sortDirection, sortKey])

  const displayedRows = useMemo(() => {
    if (!isMarketRank) return sortedRows
    return sortedRows.slice(0, visibleCount)
  }, [sortedRows, visibleCount, isMarketRank])

  const handleLoadMore = () => {
    setVisibleCount(prev => Math.min(prev + 200, sortedRows.length))
  }

  const handleSortChange = nextSortKey => {
    if (!allowedSortableFields.has(nextSortKey)) return

    if (sortKey === nextSortKey) {
      if (isFilteredRankList && nextSortKey === 'rank_change') {
        if (sortDirection === 'desc') setSortDirection('asc')
        else if (sortDirection === 'asc') setSortDirection('new')
        else {
          setSortKey(normalizedDefaultSortKey)
          setSortDirection(DEFAULT_SORT_DIRECTION)
        }
        return
      }
      if (sortDirection === 'desc') setSortDirection('asc')
      else {
        setSortKey(normalizedDefaultSortKey)
        setSortDirection(DEFAULT_SORT_DIRECTION)
      }
      return
    }

    setSortKey(nextSortKey)
    setSortDirection(DEFAULT_SORT_DIRECTION)
  }

  // 是否為「若現在換倉會入選」的股票
  const isRowSelected = row => (isHighDividend
    ? (highDivSelectionIds?.has(row.stock_id) ?? false)
    : multiFactorSelectionIds
      ? multiFactorSelectionIds.has(row.stock_id)
      : (selectionTopN !== null && regime === selectionRegime && Number.isFinite(row.base_rank) && row.base_rank <= selectionTopN))

  return {
    isFilteredRankList,
    showFilterColumn,
    isMarketRank,
    isMultiFactor,
    isHighDividend,
    isBearSelection,
    selectionTopN,
    gridCols,
    minWidth,
    changeHeaderText,
    sortKey,
    sortDirection,
    selectedStock,
    setSelectedStock,
    search,
    setSearch,
    loading,
    scrollContainerRef,
    metricColumns,
    allowedSortableFields,
    sortedRows,
    displayedRows,
    handleLoadMore,
    handleSortChange,
    isRowSelected,
  }
}
