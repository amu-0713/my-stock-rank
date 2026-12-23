// src/pages/CryptoPage.jsx
// 加密貨幣「品質趨勢」策略：回測績效、規則、驗證摘要、最近持倉、實盤追蹤。
// 資料：public/crypto/summary.json（由 123 repo 的 tools/export_web.py 產生）、public/crypto/live.json（實盤／紙上交易，可不存在）
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import PageShell, { Notice, PageSection, StatRow } from '../components/PageShell.jsx'
import { yearStartTicks } from '../lib/chartTicks.js'

const STRATEGY_COLOR = '#1f45c4'
const BTC_COLOR = '#7b8899'

// 綠漲紅跌（與首頁、策略說明頁一致）
function toneClass(v) {
  if (v === null || v === undefined || Number.isNaN(v) || v === 0) return 'text-ink-2'
  return v > 0 ? 'text-gain' : 'text-loss'
}

function fmtPct(v, digits = 1, signed = false) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  const sign = signed && v > 0 ? '+' : ''
  return `${sign}${v.toFixed(digits)}%`
}

function fmtNum(v, digits = 2) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  return v.toFixed(digits)
}

const RULES = [
  { title: '幣池', body: '只看幣安上的主流幣，依成交額與上市時間篩選，避開流動性不足的小幣。' },
  { title: '品質排序', body: '以低波動、高流動性兩個因子評分，挑出品質較好的候選。' },
  { title: '趨勢確認', body: '候選中只買價格趨勢向上、且相對 BTC 走強的幣，集中持有少數幾檔。' },
  { title: '空位處理', body: '符合條件的幣不夠時，改持有 BTC 或穩定幣，閒置資金放活期生息。' },
  { title: '出場', body: '持有中的幣跌破趨勢就自動賣出，新買進的部位採用較嚴格的出場條件。' },
  { title: '風險控制', body: '依市場波動自動調整整體部位大小，並把資金分批、錯開時間調倉。' },
]

const VALIDATION = [
  { test: '參數隨機擾動 240 組', result: '沒有任何一組年化為負，Sharpe 中位數 1.33' },
  { test: '前進式驗證（2020 起）', result: '年化 76%、最大回撤 -29%，與固定參數接近' },
  { test: '區塊拔靴法', result: '最大回撤中位數 -33%，最差 5% 情境約 -47%' },
  { test: '多重檢定（Deflated Sharpe）', result: '假設試驗 5,000 次仍顯著（99.7%）' },
  { test: '排除表現最好的幣', result: '排除 BNB、ETH、SHIB 後年化仍有 58%' },
  { test: '實盤程式逐日重播', result: '與回測日報酬相關係數 0.993' },
  { test: '收盤後延遲成交', result: '6 小時內影響不大；延遲 1 天 Calmar 明顯下降' },
]

function CurveTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-line bg-white p-3 text-xs shadow-md">
      <div className="mb-1 text-ink-2">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex justify-between gap-4">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="font-semibold tabular-nums text-ink">
            {p.dataKey.startsWith('dd') ? fmtPct(p.value) : `${p.value.toFixed(2)} 倍`}
          </span>
        </div>
      ))}
    </div>
  )
}

function LiveSection({ live }) {
  if (!live) {
    return (
      <div className="text-[15px] leading-relaxed text-ink-2">
        自動交易程式上線後，這裡會每天更新紙上交易／實盤的淨值，並與回測對照。
      </div>
    )
  }
  const nav = live.nav ?? []
  const last = nav[nav.length - 1]
  const ret = last ? (last[1] / nav[0][1] - 1) * 100 : null
  return (
    <div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-2">
        <span>模式：<b className="text-ink">{live.mode === 'live' ? '實盤' : '紙上交易'}</b></span>
        <span>開始：{nav[0]?.[0] ?? '—'}</span>
        <span>最新：{last?.[0] ?? '—'}</span>
        <span>累積報酬：<b className={toneClass(ret)}>{fmtPct(ret, 2, true)}</b></span>
      </div>
      {nav.length > 1 ? (
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={nav.map(([date, v]) => ({ date, v: (v / nav[0][1] - 1) * 100 }))}>
              <CartesianGrid stroke="#e9edf1" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#4a5a70' }} minTickGap={40} />
              <YAxis tick={{ fontSize: 12, fill: '#4a5a70' }} tickFormatter={(v) => `${v.toFixed(0)}%`} width={44} />
              <Tooltip formatter={(v) => fmtPct(v, 2, true)} />
              <Line type="monotone" dataKey="v" name="累積報酬" stroke={STRATEGY_COLOR} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </div>
  )
}

export default function CryptoPage() {
  const [data, setData] = useState(null)
  const [live, setLive] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetch('/crypto/summary.json', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`讀取資料失敗：HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => { if (!cancelled) setData(json) })
      .catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : '讀取資料失敗') })
    fetch('/crypto/live.json', { cache: 'no-store' })                 // 尚未上線時不存在，忽略錯誤
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => { if (!cancelled && json?.nav?.length) setLive(json) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const s = data?.metrics?.strategy
  const b = data?.metrics?.btc
  const curve = useMemo(() => data?.curve ?? [], [data])
  const yearTicks = useMemo(() => yearStartTicks(curve), [curve])

  return (
    <PageShell
      eyebrow="策略 3 · 加密貨幣"
      title="品質趨勢策略"
      description={<>
        在幣安主流幣中，挑選低波動、高流動性、且趨勢向上的幣集中持有；
        全程自動下單，每天檢查出場、每週調倉兩次。
      </>}
      meta={<>
        <span>回測期間：{data?.start_date ?? '—'} ～ {data?.end_date ?? '—'}</span>
        <span>資料產生：{data?.generated_at ?? '—'}</span>
        <Link to="/crypto/mix" className="font-medium text-brand hover:underline">與台股策略混合配置 →</Link>
      </>}
    >

      {error ? <Notice tone="error">{error}（請確認 public/crypto/summary.json 存在）</Notice> : null}
      {!data && !error ? <Notice>資料載入中...</Notice> : null}

      {data ? (
        <>
          <PageSection title="回測績效">
            <StatRow items={[
              { label: '年化報酬', value: fmtPct(s.cagr), sub: `BTC ${fmtPct(b.cagr)}`, className: toneClass(s.cagr) },
              { label: '最大回撤', value: fmtPct(s.mdd), sub: `BTC ${fmtPct(b.mdd)}`, className: 'text-loss' },
              { label: '年化波動', value: fmtPct(s.vol), sub: `BTC ${fmtPct(b.vol)}` },
              { label: 'Sharpe', value: fmtNum(s.sharpe), sub: `BTC ${fmtNum(b.sharpe)}` },
              { label: 'Calmar', value: fmtNum(s.calmar), sub: `BTC ${fmtNum(b.calmar)}` },
            ]} />
            <p className="mt-6 max-w-[48em] text-sm leading-relaxed text-ink-2">{data.method_note}</p>
          </PageSection>

          <PageSection title="淨值（對數刻度）">
            <div className="h-72 lg:h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curve} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="#e9edf1" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#4a5a70' }} ticks={yearTicks} interval={0} tickFormatter={(d) => d.slice(0, 4)} />
                  <YAxis scale="log" domain={['auto', 'auto']} tick={{ fontSize: 12, fill: '#4a5a70' }} width={44}
                    tickFormatter={(v) => `${v >= 10 ? v.toFixed(0) : v.toFixed(1)}x`} allowDataOverflow />
                  <Tooltip content={<CurveTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="strategy" name="策略" stroke={STRATEGY_COLOR} strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="btc" name="BTC 買進持有" stroke={BTC_COLOR} strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </PageSection>

          <PageSection title="回撤">
            <div className="h-48 lg:h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={curve} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="#e9edf1" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#4a5a70' }} ticks={yearTicks} interval={0} tickFormatter={(d) => d.slice(0, 4)} />
                  <YAxis tick={{ fontSize: 12, fill: '#4a5a70' }} width={44} tickFormatter={(v) => `${v}%`} />
                  <Tooltip content={<CurveTooltip />} />
                  <Area type="monotone" dataKey="dd_btc" name="BTC" stroke={BTC_COLOR} fill={BTC_COLOR} fillOpacity={0.15} strokeWidth={1} />
                  <Area type="monotone" dataKey="dd" name="策略" stroke={STRATEGY_COLOR} fill={STRATEGY_COLOR} fillOpacity={0.25} strokeWidth={1.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PageSection>

          <PageSection title="逐年報酬">
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead className="border-b border-ink text-[13px] text-ink-2">
                  <tr>
                    <th className="whitespace-nowrap py-2.5 pr-3 text-left font-medium">年度</th>
                    {data.yearly.map((y) => <th key={y.year} className="whitespace-nowrap py-2.5 pl-3 text-right font-medium">{y.year}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-line-soft">
                    <td className="whitespace-nowrap py-3 pr-3 text-ink">策略</td>
                    {data.yearly.map((y) => <td key={y.year} className={`py-3 pl-3 text-right font-semibold ${toneClass(y.strategy)}`}>{fmtPct(y.strategy, 0, true)}</td>)}
                  </tr>
                  <tr className="border-t border-line-soft">
                    <td className="whitespace-nowrap py-3 pr-3 text-ink-2">BTC</td>
                    {data.yearly.map((y) => <td key={y.year} className={`py-3 pl-3 text-right ${toneClass(y.btc)}`}>{fmtPct(y.btc, 0, true)}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">第一年與最後一年為部分年度。</p>
          </PageSection>

          <PageSection title="實盤／紙上交易追蹤">
            <LiveSection live={live} />
          </PageSection>

          <PageSection title="最近一次調倉（回測訊號）">
            <div className="grid gap-8 sm:grid-cols-2">
              {Object.entries(data.holdings ?? {}).map(([name, h]) => (
                <div key={name} className="border-t border-ink pt-4">
                  <div className="text-base font-semibold text-ink">{name} 帳 · {h.rebalance_day}收盤</div>
                  <div className="mt-1 text-sm text-ink-2">台灣時間 {h.date} 08:00 後執行</div>
                  <ul className="mt-3 space-y-1.5">
                    {h.positions.length ? h.positions.map((p) => (
                      <li key={p.coin} className="flex items-center gap-3 text-sm">
                        <span className="w-16 font-medium text-ink">{p.coin}</span>
                        <span className="relative h-2 flex-1 overflow-hidden bg-line-soft">
                          <span className="absolute inset-y-0 left-0" style={{ width: `${p.weight}%`, backgroundColor: STRATEGY_COLOR }} />
                        </span>
                        <span className="w-12 text-right tabular-nums text-ink-2">{p.weight}%</span>
                      </li>
                    )) : <li className="text-sm text-ink-2">全部持有 USDT</li>}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              權重為調整前的目標比例；實際部位會依市場波動調整（目前約 {fmtPct(data.exposure_now, 0)}），並可能因每日出場而提前賣出。
            </p>
          </PageSection>

          <PageSection title="策略規則">
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {RULES.map((r, i) => (
                <li key={r.title} className="border-t border-line py-5">
                  <div className="text-base font-semibold text-ink">{i + 1}. {r.title}</div>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{r.body}</p>
                </li>
              ))}
            </ol>
          </PageSection>

          <PageSection title="驗證摘要">
            <div className="border-b border-line">
              <table className="w-full text-[15px]">
                <tbody>
                  {VALIDATION.map((v) => (
                    <tr key={v.test} className="border-t border-line">
                      <td className="w-2/5 py-3 pr-6 align-top font-medium text-ink">{v.test}</td>
                      <td className="py-3 text-ink-2">{v.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 max-w-[48em] border-l-2 border-ink pl-4 text-[15px] leading-relaxed">
              回測最終設定勝過 98% 以上的隨機參數組合，屬於偏樂觀的情況；2022 年下半年以後年化約 30%。
              合理預期為<b>年化約 45%～60%、最大回撤約 -35%～-45%</b>。
            </div>
          </PageSection>

          <PageSection title="免責聲明">
            <p className="max-w-[48em] text-[15px] leading-relaxed text-ink-2">
              本頁為個人研究的歷史回測結果，不構成任何投資建議。加密貨幣波動極大，可能損失全部本金。
            </p>
          </PageSection>
        </>
      ) : null}
    </PageShell>
  )
}
