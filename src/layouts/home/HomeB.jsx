import SiteHeader from '../SiteHeader.jsx'
import {
  Disclaimer, EnterButton, InfoButton, PageIntro, PerformanceChart, PeriodSwitch, RebalanceLink, UpdateInfo,
} from './homeParts.jsx'
import { metricsOf, SECTION_COPY } from './homeHelpers.js'

const ROW = 'grid grid-cols-2 border-b border-line lg:grid-cols-[180px_1fr_1fr]'
const LABEL = 'col-span-2 pt-4 text-sm text-ink-2 lg:col-span-1 lg:py-5 lg:text-[15px]'
const cell = index => `min-w-0 pb-4 lg:py-5 ${index ? 'border-l border-line pl-4 lg:pl-8' : 'pr-4 lg:border-l lg:border-line lg:px-8'}`

// B：比較表。兩個策略並排成欄，同一項目落在同一列。
export default function HomeB({ strategies, updatedAt }) {
  const metrics = strategies.map(strategy => metricsOf(strategy.overview))
  return (
    <div id="top" className="font-biz min-h-screen bg-white text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-[1240px] px-4 md:px-6 lg:px-8">
        <div className="grid gap-6 py-10 lg:grid-cols-12 lg:items-end lg:gap-8 lg:py-16">
          <div className="lg:col-span-8"><PageIntro /></div>
          <div className="lg:col-span-4 lg:border-l lg:border-line lg:pl-8"><UpdateInfo updatedAt={updatedAt} /></div>
        </div>

        <section id="strategies" className="scroll-mt-8">
          <div className={`${ROW} border-t-2 border-t-ink`}>
            <div className="col-span-2 border-b border-line py-4 lg:col-span-1 lg:border-b-0 lg:py-6 lg:pr-6">
              <h2 className="text-lg font-semibold">{SECTION_COPY.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">{SECTION_COPY.text}</p>
            </div>
            {strategies.map((strategy, index) => (
              <div key={strategy.id} className={`${cell(index)} pt-4 lg:pt-6`}>
                <h3 className="text-xl font-semibold lg:text-[28px]">{strategy.name}</h3>
                <p className="mt-1 text-sm text-ink-2 lg:text-base">{strategy.tagline}</p>
                <div className="mt-4 flex flex-col gap-2 lg:mt-5 lg:flex-row lg:gap-3">
                  <EnterButton strategy={strategy} />
                  <InfoButton strategy={strategy} />
                </div>
              </div>
            ))}
          </div>

          {metrics[0].map((metric, row) => (
            <div key={metric.label} className={ROW}>
              <div className={`${LABEL} lg:self-center`}>{metric.label}</div>
              {strategies.map((strategy, index) => (
                <div key={strategy.id} className={cell(index)}>
                  <div className={`text-2xl font-semibold tabular-nums lg:text-[32px] lg:leading-tight ${metrics[index][row].className}`}>{metrics[index][row].value}</div>
                </div>
              ))}
            </div>
          ))}

          <div className={ROW}>
            <div className={`${LABEL} lg:self-center`}>回測期間</div>
            {strategies.map((strategy, index) => (
              <div key={strategy.id} className={`${cell(index)} flex flex-col lg:flex-row lg:items-center lg:justify-between`}>
                <span className="text-base tabular-nums">2010 - {strategy.endYear}</span>
                <RebalanceLink strategy={strategy} />
              </div>
            ))}
          </div>

          <div className="mt-10 grid border-y border-line lg:mt-16 lg:grid-cols-2">
            {strategies.map((strategy, index) => (
              <div key={strategy.id} className={`min-w-0 py-8 ${index ? 'border-t border-line lg:border-l lg:border-t-0 lg:pl-8' : 'lg:pr-8'}`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold">{strategy.name}</h3>
                  <PeriodSwitch strategy={strategy} className="w-full sm:w-auto" />
                </div>
                <PerformanceChart strategy={strategy} heightClass="h-[260px] lg:h-[320px]" />
              </div>
            ))}
          </div>
        </section>
        <div className="pb-24 pt-10"><Disclaimer /></div>
      </main>
    </div>
  )
}
