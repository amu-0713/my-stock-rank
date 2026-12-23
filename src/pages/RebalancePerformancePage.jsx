// src/pages/RebalancePerformancePage.jsx
// 「換倉至今表現」— 整體持倉 + 個股換倉至今報酬視覺化（首頁 / 排名頁的第二入口）
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import PageShell, { Notice } from '../components/PageShell.jsx'

const STRATEGY_TITLES = {
  '1': '動態多因子策略',
  '2': '高息低波策略',
}

const DATA_URL = {
  '1': '/result.json',
  '2': '/result_2.json',
}

// 台股慣例：紅漲綠跌。絕對值 <= FLAT_EPS 視為持平（灰色）。
const UP_COLOR = '#bf2a3a'
const DOWN_COLOR = '#08775a'
const FLAT_COLOR = '#7b8899'
const FLAT_EPS = 0.05

function toneOf(v) {
  if (v === null || v === undefined || Number.isNaN(v) || Math.abs(v) <= FLAT_EPS) return 'flat'
  return v > 0 ? 'up' : 'down'
}

function toneColor(v) {
  const t = toneOf(v)
  return t === 'up' ? UP_COLOR : t === 'down' ? DOWN_COLOR : FLAT_COLOR
}

function toneTextClass(v) {
  const t = toneOf(v)
  return t === 'up' ? 'text-loss' : t === 'down' ? 'text-gain' : 'text-ink-2'
}

function fmtSignedPct(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  const sign = v > 0 ? '+' : ''
  return `${sign}${v.toFixed(2)}%`
}

function HoldingBarRow({ rank, row, maxAbs }) {
  const val = row.return_since_rebalance_pct
  const pct = maxAbs > 0 ? Math.min(100, (Math.abs(val) / maxAbs) * 100) : 0
  const color = toneColor(val)
  return (
    <li className="grid h-12 grid-cols-[24px_minmax(0,116px)_minmax(0,1fr)_68px] items-center gap-x-3 border-b border-line-soft text-sm md:h-11 md:grid-cols-[28px_152px_minmax(0,1fr)_76px] md:gap-x-4">
      <span className="tabular-nums text-ink-2">{rank}</span>
      <span className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-2" title={`${row.full_name || row.name}（${row.stock_id}）`}>
        <span className="font-semibold tabular-nums">{row.stock_id}</span>
        <span className="truncate">{row.name}</span>
      </span>
      <span className="h-3 bg-wash">
        <span className="block h-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </span>
      <span className={`text-right font-semibold tabular-nums ${toneTextClass(val)}`}>{fmtSignedPct(val)}</span>
    </li>
  )
}

export default function RebalancePerformancePage() {
  const { id } = useParams()
  const dataUrl = DATA_URL[id] ?? DATA_URL['1']
  const title = STRATEGY_TITLES[id] ?? `策略${id}`

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch(dataUrl, { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`讀取資料失敗：HTTP ${res.status}`)
        return await res.json()
      })
      .then((json) => { if (!cancelled) setData(json) })
      .catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : '讀取資料失敗') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [dataUrl])

  const sinceRebalance = data?.overview?.since_rebalance

  const sortedHoldings = useMemo(() => {
    const holdings = data?.current_holdings_rank ?? []
    return holdings
      .filter((h) => h.return_since_rebalance_pct !== undefined && h.return_since_rebalance_pct !== null)
      .slice()
      .sort((a, b) => b.return_since_rebalance_pct - a.return_since_rebalance_pct)
  }, [data])

  const breadth = useMemo(() => {
    let up = 0, down = 0, flat = 0
    for (const h of sortedHoldings) {
      const t = toneOf(h.return_since_rebalance_pct)
      if (t === 'up') up++
      else if (t === 'down') down++
      else flat++
    }
    return { up, down, flat }
  }, [sortedHoldings])

  const pieData = useMemo(() => (
    [
      { key: 'up', label: '上漲', value: breadth.up, color: UP_COLOR },
      { key: 'down', label: '下跌', value: breadth.down, color: DOWN_COLOR },
      { key: 'flat', label: '持平', value: breadth.flat, color: FLAT_COLOR },
    ].filter((d) => d.value > 0)
  ), [breadth])

  const maxAbs = useMemo(() => (
    sortedHoldings.reduce((max, h) => Math.max(max, Math.abs(h.return_since_rebalance_pct ?? 0)), 0)
  ), [sortedHoldings])

  return (
    <PageShell
      back={(
        <Link to={`/strategy/${id}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand hover:underline md:min-h-0">
          <ChevronLeft size={16} aria-hidden /> 返回排名
        </Link>
      )}
      title={`${title}・換倉至今表現`}
      description={sinceRebalance?.date ? (
        <>
          自最近換倉日 {sinceRebalance.date} 至 {data?.latest_date ?? '—'}
          {data?.regime_at_rebalance && (
            <>
              ・換倉當時系統判斷
              <span className={`font-semibold ${data.regime_at_rebalance === 'bear' ? 'text-loss' : 'text-gain'}`}>
                {data.regime_at_rebalance === 'bear' ? '熊市' : '牛市'}
              </span>
              ，選出 {sortedHoldings.length} 檔
            </>
          )}
        </>
      ) : null}
    >
      {loading ? <Notice>資料載入中...</Notice> : error ? <Notice tone="error">{error}</Notice> : (
        <div className="grid gap-10 py-10 lg:grid-cols-12 lg:gap-8 lg:py-14">
          {/* 整體摘要：大數字 + 上漲/下跌/持平圓餅圖 */}
          <section className="flex items-center justify-between gap-6 lg:col-span-4 lg:flex-col lg:items-start lg:justify-start lg:pr-8">
            <div>
              <h2 className="text-base font-semibold">整體持倉換倉至今報酬</h2>
              <div className={`mt-2 text-[40px] font-semibold leading-tight tabular-nums lg:text-[56px] ${toneTextClass(sinceRebalance?.return_pct)}`}>
                {fmtSignedPct(sinceRebalance?.return_pct)}
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                {breadth.up} 檔上漲・{breadth.down} 檔下跌
                {breadth.flat ? `・${breadth.flat} 檔持平` : ''}
                （共 {sortedHoldings.length} 檔，等權重平均）
              </p>
            </div>
            {pieData.length > 0 && (
              <div className="h-[140px] w-[140px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="label"
                        innerRadius={38}
                        outerRadius={60}
                        paddingAngle={pieData.length > 1 ? 3 : 0}
                        strokeWidth={0}
                      >
                        {pieData.map((d) => <Cell key={d.key} fill={d.color} />)}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${value} 檔`, name]} />
                    </PieChart>
                  </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* 個股換倉至今報酬（由高到低） */}
          <section className="min-w-0 lg:col-span-8">
            <h2 className="border-b border-ink pb-3 text-base font-semibold">個股換倉至今報酬（由高到低）</h2>
            {sortedHoldings.length > 0 ? (
              <ol>
                {sortedHoldings.map((row, index) => (
                  <HoldingBarRow key={row.stock_id} rank={index + 1} row={row} maxAbs={maxAbs} />
                ))}
              </ol>
            ) : <Notice>目前沒有資料</Notice>}
            <p className="mt-5 text-[13px] leading-relaxed text-ink-2">
              報酬已含股息，數字來自 FinLab 回測引擎的實際成交紀錄。僅供研究參考，不構成投資建議。
            </p>
          </section>
        </div>
      )}
    </PageShell>
  )
}
