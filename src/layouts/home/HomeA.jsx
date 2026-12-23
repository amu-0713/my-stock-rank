import SiteHeader from '../SiteHeader.jsx'
import {
  Disclaimer, EnterButton, InfoButton, PageIntro, PerformanceChart, RebalanceLink, UpdateInfo,
} from './homeParts.jsx'
import { metricsOf, SECTION_COPY } from './homeHelpers.js'

const WRAP = 'mx-auto max-w-[1240px] px-4 md:px-6 lg:px-8'

// A：長頁敘事。每個策略一整段，左右欄位交錯。
export default function HomeA({ strategies, updatedAt }) {
  return (
    <div id="top" className="font-biz min-h-screen bg-white text-ink">
      <SiteHeader />
      <main>
        <div className={`${WRAP} py-12 lg:pb-24 lg:pt-28`}>
          <PageIntro />
        </div>
        <section id="strategies" className="scroll-mt-8 border-t border-line">
          <div className={`${WRAP} grid gap-2 py-8 lg:grid-cols-12 lg:gap-8`}>
            <h2 className="text-[22px] font-semibold lg:col-span-4 lg:text-[28px]">{SECTION_COPY.title}</h2>
            <p className="self-center text-[15px] text-ink-2 lg:col-span-8 lg:text-base">{SECTION_COPY.text}</p>
          </div>
          {strategies.map((strategy, index) => (
            <article key={strategy.id} className={`border-t border-line ${index % 2 ? 'bg-wash' : ''}`}>
              <div className={`${WRAP} grid gap-10 py-10 lg:grid-cols-12 lg:gap-8 lg:py-20`}>
                <div className={`lg:col-span-4 ${index % 2 ? 'lg:order-2' : ''}`}>
                  <h3 className="text-[22px] font-semibold lg:text-[28px]">{strategy.name}</h3>
                  <p className="mt-2 text-base text-ink-2">{strategy.tagline}</p>
                  <p className="mt-1 text-sm text-ink-2">回測期間：2010 - {strategy.endYear}</p>
                  <dl className="mt-6 border-t border-line">
                    {metricsOf(strategy.overview).map(metric => (
                      <div key={metric.label} className="flex items-baseline justify-between border-b border-line py-3">
                        <dt className="text-[15px] text-ink-2">{metric.label}</dt>
                        <dd className={`text-xl font-semibold tabular-nums ${metric.className}`}>{metric.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:flex">
                    <EnterButton strategy={strategy} />
                    <InfoButton strategy={strategy} />
                  </div>
                  <RebalanceLink strategy={strategy} className="mt-2" />
                </div>
                <div className={`min-w-0 lg:col-span-8 ${index % 2 ? 'lg:pr-8' : 'lg:pl-8'}`}>
                  <PerformanceChart strategy={strategy} heightClass="h-[280px] lg:h-[400px]" periodInHeader />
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
    </div>
  )
}
