import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { tone } from './homeHelpers.js'

const PERIODS = ['今年', '1年', '5年', '全部']

export function PageIntro({ className = '' }) {
  return (
    <>
      <h1 className={`text-[30px] font-semibold leading-tight text-ink lg:text-[44px] ${className}`}>量化選股策略排名</h1>
      <p className="mt-4 max-w-[36em] text-[15px] leading-relaxed text-ink-2 lg:text-lg">
        提供策略入口與最新資訊摘要，讓使用者從首頁直接進入各策略頁面查看排名與分數表現。
      </p>
    </>
  )
}

export function EnterButton({ strategy, className = '' }) {
  return (
    <Link to={strategy.to} className={`inline-flex h-11 items-center justify-center whitespace-nowrap rounded bg-brand px-5 text-[15px] font-medium text-white hover:bg-brand-deep ${className}`}>
      進入策略
    </Link>
  )
}

export function InfoButton({ strategy, className = '' }) {
  return (
    <button type="button" onClick={strategy.openInfo} className={`inline-flex h-11 items-center justify-center whitespace-nowrap rounded border border-line bg-white px-5 text-[15px] font-medium text-ink hover:border-ink ${className}`}>
      策略介紹
    </button>
  )
}

export function RebalanceLink({ strategy, className = '' }) {
  return (
    <Link to={`/strategy/${strategy.id}/rebalance`} className={`inline-flex min-h-11 items-center whitespace-nowrap text-[15px] font-medium text-brand hover:underline ${className}`}>
      換倉至今表現 →
    </Link>
  )
}

export function PeriodSwitch({ strategy, className = '' }) {
  return (
    <div role="group" aria-label={`${strategy.name} 期間`} className={`flex h-11 rounded border border-line md:h-9 ${className}`}>
      {PERIODS.map(period => (
        <button
          key={period}
          type="button"
          aria-pressed={strategy.period === period}
          onClick={() => strategy.setPeriod(period)}
          className={`min-w-14 flex-1 whitespace-nowrap border-l border-line px-3 text-sm first:border-l-0 ${strategy.period === period ? 'bg-ink font-medium text-white' : 'text-ink-2 hover:bg-wash hover:text-ink'}`}
        >
          {period}
        </button>
      ))}
    </div>
  )
}

function dateTick(data, period) {
  return (value, index) => {
    const date = new Date(value)
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const prev = data[index - 1] ? new Date(data[index - 1].date) : null
    const newYear = prev ? year !== prev.getFullYear() : true
    const newMonth = prev ? month !== prev.getMonth() + 1 : true
    if (period === '今年' && newMonth && month % 2 !== 0) return `${month}月`
    if (period === '1年' && newMonth && (month - 1) % 3 === 0) return `${year}/${month}`
    if (period === '5年' && newYear && year % 2 === 0) return `${year}`
    if (period === '全部' && newYear && year % 5 === 0) return `${year}`
    return ''
  }
}

// 讀數放在圖外，滑過曲線時跟著更新；未滑過時顯示最新一日
export function PerformanceChart({ strategy, heightClass, periodInHeader = false }) {
  const [hoverIndex, setHoverIndex] = useState(null)
  const data = strategy.chart?.[strategy.period] ?? []
  const point = data[hoverIndex] ?? data[data.length - 1]
  const reading = value => `${value > 0 ? '+' : ''}${value}%`

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h3 className="text-base font-semibold text-ink">策略 vs. 大盤績效</h3>
          <div className="mt-1 flex min-h-6 flex-wrap items-center gap-x-4 text-sm tabular-nums text-ink-2">
            {point ? (
              <>
                <span>{point.date}</span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="w-4 border-t-2 border-brand" />策略
                  <b className={`font-semibold ${tone(point.returns)}`}>{reading(point.returns)}</b>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="w-4 border-t-2 border-dashed border-ink-2" />大盤
                  <b className="font-semibold text-ink">{reading(point.benchmark)}</b>
                </span>
              </>
            ) : null}
          </div>
        </div>
        {periodInHeader ? <PeriodSwitch strategy={strategy} className="w-full md:w-auto" /> : null}
      </div>
      <div className={`mt-4 ${heightClass}`}>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 0, left: 4, bottom: 0 }}
              onMouseMove={state => setHoverIndex(state?.isTooltipActive ? Number(state.activeTooltipIndex) : null)}
              onMouseLeave={() => setHoverIndex(null)}
            >
              <CartesianGrid vertical={false} stroke="#e9edf1" />
              <XAxis dataKey="date" axisLine={{ stroke: '#d5dbe3' }} tickLine={false} interval={0} tick={{ fill: '#4a5a70', fontSize: 12 }} tickFormatter={dateTick(data, strategy.period)} padding={{ left: 12 }} />
              <YAxis orientation="right" width={58} axisLine={false} tickLine={false} tick={{ fill: '#4a5a70', fontSize: 12 }} tickFormatter={value => `${value.toLocaleString('zh-TW')}%`} />
              <Tooltip content={() => null} cursor={{ stroke: '#4a5a70' }} />
              <Line dataKey="benchmark" stroke="#7b8899" strokeWidth={1.5} strokeDasharray="4 4" dot={false} activeDot={{ r: 3, fill: '#7b8899' }} isAnimationActive={false} connectNulls />
              <Line dataKey="returns" stroke="#1f45c4" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#1f45c4' }} isAnimationActive={false} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center text-sm text-ink-2">{strategy.isLoading ? '數據載入中...' : '—'}</div>
        )}
      </div>
    </div>
  )
}

export function UpdateInfo({ updatedAt }) {
  return (
    <section id="meta" className="scroll-mt-8">
      <h2 className="text-base font-semibold text-ink">更新與聯絡</h2>
      <dl className="mt-3 flex flex-wrap gap-x-3 text-[15px]">
        <dt className="text-ink-2">最近更新時間</dt>
        <dd className="tabular-nums text-ink">{updatedAt}</dd>
      </dl>
    </section>
  )
}

export function Disclaimer() {
  return (
    <section id="disclaimer" className="scroll-mt-8">
      <h2 className="text-base font-semibold text-ink">免責聲明</h2>
      <p className="mt-3 max-w-[44em] text-[15px] leading-relaxed text-ink-2">
        本頁資訊僅供研究與介面展示，不構成任何投資建議。實際決策請自行評估風險並確認資料來源與時效性。
      </p>
    </section>
  )
}
