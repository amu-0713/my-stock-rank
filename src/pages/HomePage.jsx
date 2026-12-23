// src/pages/HomePage.jsx
import { useEffect, useState } from 'react'
import Dialog from '../components/Dialog.jsx'
import SiteHeader from '../components/SiteHeader.jsx'
import {
  Disclaimer, EnterButton, InfoButton, PageIntro, PerformanceChart, RebalanceLink, UpdateInfo,
} from '../components/home/homeParts.jsx'
import { metricsOf, SECTION_COPY } from '../components/home/homeHelpers.js'
import { STRATEGY_ENTRIES } from '../data/strategyEntries.js'

const WRAP = 'mx-auto max-w-[1240px] px-4 md:px-6 lg:px-8'

function StrategyInfoModal({ strategyName, onClose, children }) {
  return (
    <Dialog label={`${strategyName} 策略邏輯介紹`} onClose={onClose}>
      <h3 className="mb-6 border-b border-line pb-4 pr-10 text-lg font-semibold">「 {strategyName} 」策略邏輯介紹</h3>
      {children}
      <button type="button" onClick={onClose} className="mt-6 h-11 w-full rounded bg-brand text-[15px] font-medium text-white hover:bg-brand-deep">我知道了</button>
    </Dialog>
  )
}

function StrategyInfoModals({ infoModalId, setInfoModalId }) {
  return (
    <>
        {infoModalId === '1' && (
          <StrategyInfoModal
            strategyName="動態多因子"
            onClose={() => setInfoModalId(null)}
          >
            <div className="space-y-5 text-ink-2 leading-relaxed">
              <p className="text-[15px]">
                本策略為<span className="font-semibold text-ink">每季換股</span>的量化多因子模型。
              </p>
              <p className="text-[15px]">
                完全以<span className="font-semibold text-ink">固定邏輯規則</span>運作，不含人工主觀挑選，純粹由量化條件與數學模型驅動。
              </p>
              <p className="text-[15px]">
                先透過基本濾網篩選合格股票，再依牛熊市濾網判斷市場狀態，<span className="font-semibold text-ink">動態調整因子權重</span>進行排名。
              </p>
              <div className="pt-4">
                <p className="font-medium text-ink mb-4">因子排名使用：</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border-l-2 border-line pl-4">
                    <div className="mb-2 font-semibold text-ink">牛市</div>
                    <div className="space-y-2.5 text-[15px]">
                      <div>• RS 相對強弱</div>
                      <div>• PEG 本益成長比</div>
                      <div>• DD 下行風險</div>
                    </div>
                  </div>
                  <div className="border-l-2 border-line pl-4">
                    <div className="mb-2 font-semibold text-ink">熊市</div>
                    <div className="space-y-2.5 text-[15px]">
                      <div>• RS 相對強弱</div>
                      <div>• Corr 低相關性</div>
                      <div>• DD 下行風險</div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-ink-2 border-t border-line pt-4">
                點擊「進入策略」查看完整排名、持股明細與詳細選股邏輯
              </p>
            </div>
          </StrategyInfoModal>
        )}

        {infoModalId === '2' && (
          <StrategyInfoModal
            strategyName="高息低波"
            onClose={() => setInfoModalId(null)}
          >
            <div className="space-y-5 text-ink-2 leading-relaxed">
              <p className="text-[15px]">
                本策略為<span className="font-semibold text-ink">每季換股</span>的量化高息低波模型。
              </p>
              <p className="text-[15px]">
                完全以<span className="font-semibold text-ink">固定邏輯規則</span>運作，不含人工主觀挑選，純粹由量化條件與數學模型驅動。
              </p>
              <p className="text-[15px]">
                先透過基本濾網篩選合格股票，再透過因子進行排名，同時<span className="font-semibold text-ink">限制金融股上限</span>。
              </p>

              <div className="pt-4">
                <p className="font-medium text-ink mb-4">因子排名使用：</p>
                <div className="border-l-2 border-line pl-4">
                  <div className="space-y-2.5 text-[15px]">
                    <div>• DY 高殖利率</div>
                    <div>• STD 低波動率</div>
                    <div>• DD 低下行風險</div>
                    <div>• MOM 動能</div>
                  </div>
                </div>
              </div>

              <p className="border-t border-line pt-4 text-[13px] text-ink-2">
                點擊「進入策略」查看完整排名、持股明細與詳細選股邏輯
              </p>
            </div>
          </StrategyInfoModal>
        )}
    </>
  )
}

const HOME_STRATEGY_CONFIG = {
  '1': {
    resultUrl: '/result.json',
    chartUrl: '/chart_data.json',
    tagline: '偏進取與動態選股',
  },
  '2': {
    resultUrl: '/result_2.json',
    chartUrl: '/chart_data_2.json',
    tagline: '偏穩健與風險控制',
  },
}

export default function HomePage() {
  const [strategyData, setStrategyData] = useState({})
  const [chartByStrategy, setChartByStrategy] = useState({})
  const [selectedPeriodByStrategy, setSelectedPeriodByStrategy] = useState({
    '1': '今年',
    '2': '今年',
  })
  const [infoModalId, setInfoModalId] = useState(null)

  // ==================== 與 RankList 一致的初始 loading 效果 ====================
  const [loadingByStrategy, setLoadingByStrategy] = useState({
    '1': true,
    '2': true,
  })

  useEffect(() => {
    Object.entries(HOME_STRATEGY_CONFIG).forEach(([id, config]) => {
      const loadStrategy = async () => {
        setLoadingByStrategy(prev => ({ ...prev, [id]: true }))

        try {
          const [resultRes, chartRes] = await Promise.all([
            fetch(config.resultUrl, { cache: 'no-store' }),
            fetch(config.chartUrl, { cache: 'no-store' }),
          ])

          const resultJson = resultRes.ok ? await resultRes.json() : null
          const chartJson = chartRes.ok ? await chartRes.json() : null

          if (resultJson) {
            setStrategyData(prev => ({ ...prev, [id]: resultJson }))
          }
          if (chartJson) {
            setChartByStrategy(prev => ({ ...prev, [id]: chartJson }))
          }
        } catch (e) {
          console.error(`Loading strategy ${id} failed:`, e)
        } finally {
          setLoadingByStrategy(prev => ({ ...prev, [id]: false }))
        }
      }

      loadStrategy()
    })
  }, [])

  const primaryData = strategyData['1']

  const strategies = STRATEGY_ENTRIES.map(entry => ({
    ...entry,
    tagline: HOME_STRATEGY_CONFIG[entry.id]?.tagline ?? entry.tagline,
    overview: strategyData[entry.id]?.overview ?? {},
    endYear: strategyData[entry.id]?.latest_date ? new Date(strategyData[entry.id].latest_date).getFullYear() : '2026',
    chart: chartByStrategy[entry.id],
    isLoading: loadingByStrategy[entry.id],
    period: selectedPeriodByStrategy[entry.id] ?? '今年',
    setPeriod: period => setSelectedPeriodByStrategy(prev => ({ ...prev, [entry.id]: period })),
    openInfo: () => setInfoModalId(entry.id),
  }))
  const updatedAt = primaryData?.updated_at
    ? primaryData.updated_at
    : (primaryData?.latest_date ? `${primaryData.latest_date} 晚上更新` : '—')

  return (
    <div id="top" className="font-biz min-h-screen bg-white text-ink">
      <SiteHeader />
      <main>
        <div className={`${WRAP} grid gap-3 py-8 lg:grid-cols-12 lg:items-center lg:gap-8`}>
          <PageIntro />
        </div>
        <section id="strategies" className="scroll-mt-8 border-line md:border-t">
          <div className={`${WRAP} hidden gap-1 py-5 md:grid lg:grid-cols-12 lg:gap-8 lg:py-4`}>
            <h2 className="text-[22px] font-semibold lg:col-span-4">{SECTION_COPY.title}</h2>
            <p className="self-center text-[15px] text-ink-2 lg:col-span-8 lg:pl-8">{SECTION_COPY.text}</p>
          </div>
          {strategies.map((strategy, index) => (
            // 桌機：248px 是導覽列＋標題＋「策略」列的高度，剩下的由一個策略填滿，下一個要往下捲才看得到
            <article key={strategy.id} className={`border-t border-line lg:min-h-[calc(100svh-248px)] ${index % 2 ? 'bg-wash' : ''}`}>
              <div className={`${WRAP} grid gap-8 py-8 lg:grid-cols-12 lg:gap-8 lg:py-10`}>
                <div className={`flex flex-col lg:col-span-4 ${index % 2 ? 'lg:order-2' : ''}`}>
                  <h3 className="text-[22px] font-semibold lg:text-[28px]">{strategy.name}</h3>
                  <p className="mt-1 text-base text-ink-2">{strategy.tagline}</p>
                  <p className="mt-1 text-sm text-ink-2">回測期間：2010 - {strategy.endYear}</p>
                  <dl className="mt-4 flex flex-1 flex-col border-t border-line">
                    {metricsOf(strategy.overview).map(metric => (
                      <div key={metric.label} className="flex flex-1 items-center justify-between border-b border-line py-2.5">
                        <dt className="text-[15px] text-ink-2">{metric.label}</dt>
                        <dd className={`text-xl font-semibold tabular-nums ${metric.className}`}>{metric.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:flex">
                    <EnterButton strategy={strategy} />
                    <InfoButton strategy={strategy} />
                  </div>
                  <RebalanceLink strategy={strategy} className="mt-1 self-start" />
                </div>
                <div className={`min-w-0 lg:col-span-8 ${index % 2 ? 'lg:pr-8' : 'lg:pl-8'}`}>
                  <PerformanceChart strategy={strategy} heightClass="h-[260px] lg:h-[max(320px,calc(100svh-428px))]" periodInHeader />
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>
      <footer className="border-t border-line">
        <div className={`${WRAP} grid gap-10 pb-24 pt-12 lg:grid-cols-12 lg:gap-8`}>
          <div className="lg:col-span-4"><UpdateInfo updatedAt={updatedAt} /></div>
          <div className="lg:col-span-8"><Disclaimer /></div>
        </div>
      </footer>
      <StrategyInfoModals infoModalId={infoModalId} setInfoModalId={setInfoModalId} />
    </div>
  )
}
