const signed = (value, digits) => (Number.isFinite(value) ? `${value > 0 ? '+' : ''}${value.toFixed(digits)}%` : '—')
export const tone = value => (Number.isFinite(value) && value < 0 ? 'text-loss' : 'text-gain')

export function metricsOf(overview) {
  return [
    { label: '年化報酬', value: signed(overview.annual_return_all, 1), className: tone(overview.annual_return_all) },
    { label: '最大回撤', value: signed(overview.max_drawdown, 1), className: 'text-loss' },
    { label: '夏普比率', value: overview.sharpe_ratio?.toFixed(2) ?? '—', className: 'text-ink' },
    { label: '今年報酬', value: signed(overview.total_return_ytd, 1), className: tone(overview.total_return_ytd) },
  ]
}

export const SECTION_COPY = { title: '策略', text: '選擇要查看的策略頁，從首頁作為主要入口進入。' }
