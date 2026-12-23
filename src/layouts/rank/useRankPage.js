import { useRankList } from '../../components/useRankList.js'

// 與原版傳給 RankList 的 props 相同
export function useRankPage({ id, tabItems, activeTab, data, regime, setRegime, isStrategy1 }) {
  const { scrollContainerRef, ...rank } = useRankList({
    title: tabItems.find(tab => tab.id === activeTab)?.label,
    rows: data?.[activeTab] ?? [],
    defaultSortKey: data?.default_sort_key,
    sortableFields: data?.sortable_fields,
    compareDate: data?.compare_date,
    strategyId: id,
    regime,
    setRegime,
    systemRegime: isStrategy1 ? data?.regime_today : undefined,
  })
  return { rank, scrollContainerRef }
}
