import { TEXT } from '../../components/useRankList.js'

export function pageDates({ data, isStrategy1 }) {
  const bear = data?.regime_today === 'bear'
  return [
    { label: '最新日期', value: data?.latest_date ?? '—' },
    ...(isStrategy1 && data?.regime_today
      ? [{ label: '系統判斷', value: bear ? '熊市' : '牛市', className: bear ? 'text-loss' : 'text-gain', title: '最新一日的即時大盤判斷，僅供切換牛熊模式參考，不影響目前持股檔數' }]
      : []),
    { label: '最近換倉日', value: data?.rebalance_base_date ?? '—' },
    { label: '預計下次換倉日', value: data?.next_rebalance_date ?? '—', className: 'text-ink' },
  ]
}

export function selectedBg(rank, row, fallback = 'bg-white') {
  if (!rank.isRowSelected(row)) return fallback
  return rank.isBearSelection ? 'bg-[#fdeff0]' : 'bg-[#e8f5f0]'
}

export function sortColumns(rank) {
  return [
    { key: 'score', label: TEXT.score, sortable: true },
    ...rank.metricColumns,
    { key: 'rank_change', label: rank.changeHeaderText, sortable: true },
    ...(rank.isFilteredRankList ? [{ key: 'filter_days', label: TEXT.filterDays, sortable: true }] : []),
  ]
}

export function sortMark(rank, key) {
  if (rank.sortKey !== key) return ''
  if (rank.sortDirection === 'new') return ' NEW'
  return rank.sortDirection === 'asc' ? ' ↑' : ' ↓'
}
