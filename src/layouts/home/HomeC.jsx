import { useState } from 'react'
import SiteHeader from '../SiteHeader.jsx'
import {
  Disclaimer, EnterButton, InfoButton, PageIntro, PerformanceChart, RebalanceLink, UpdateInfo,
} from './homeParts.jsx'
import { metricsOf, SECTION_COPY } from './homeHelpers.js'

// C：左右分割。左側深色欄選策略，右側一次只看一個策略的大圖。
export default function HomeC({ strategies, updatedAt }) {
  const [activeId, setActiveId] = useState(strategies[0].id)
  const active = strategies.find(strategy => strategy.id === activeId)
  return (
    <div id="top" className="font-biz flex min-h-screen flex-col bg-white text-ink">
      <SiteHeader wide />
      <main className="grid flex-1 lg:grid-cols-[400px_minmax(0,1fr)]">
        <div className="flex flex-col bg-ink px-4 pt-10 text-white md:px-6 lg:px-10 lg:pt-16 [&_h1]:text-white [&_h1]:lg:text-[40px] [&_h1+p]:text-white/75 [&_h1+p]:lg:text-base">
          <PageIntro />
          <section id="strategies" className="mt-10 scroll-mt-8 lg:mt-16">
            <h2 className="text-lg font-semibold">{SECTION_COPY.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-white/75">{SECTION_COPY.text}</p>
            <div role="group" aria-label={SECTION_COPY.title} className="-mx-4 mt-5 grid grid-cols-2 border-t border-white/25 md:-mx-6 lg:-mx-10 lg:grid-cols-1">
              {strategies.map(strategy => {
                const selected = strategy.id === activeId
                const ytd = metricsOf(strategy.overview)[3]
                return (
                  <button
                    key={strategy.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveId(strategy.id)}
                    className={`flex flex-col gap-3 px-4 py-5 text-left md:px-6 lg:flex-row lg:items-end lg:justify-between lg:border-b lg:border-white/25 lg:px-10 lg:py-6 ${selected ? 'bg-white text-ink' : 'text-white hover:bg-white/10'}`}
                  >
                    <span>
                      <span className="block text-lg font-semibold lg:text-xl">{strategy.name}</span>
                      <span className={`mt-1 block text-sm ${selected ? 'text-ink-2' : 'text-white/75'}`}>{strategy.tagline}</span>
                    </span>
                    <span className="lg:text-right">
                      <span className={`block text-[13px] ${selected ? 'text-ink-2' : 'text-white/75'}`}>{ytd.label}</span>
                      <span className={`text-lg font-semibold tabular-nums ${selected ? ytd.className : ''}`}>{ytd.value}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        <div className="flex min-w-0 flex-col px-4 py-8 md:px-6 lg:px-12 lg:py-12">
          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
            <div>
              <h2 className="text-[22px] font-semibold lg:text-[28px]">{active.name}</h2>
              <p className="mt-1 text-[15px] text-ink-2">回測期間：2010 - {active.endYear}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <EnterButton strategy={active} />
              <InfoButton strategy={active} />
              <RebalanceLink strategy={active} className="sm:ml-3" />
            </div>
          </div>
          <dl className="my-8 grid grid-cols-2 gap-y-5 border-y border-line py-5 md:grid-cols-4">
            {metricsOf(active.overview).map((metric, index) => (
              <div key={metric.label} className={`${index % 2 ? 'border-l border-line pl-5' : ''} ${index === 2 ? 'md:border-l md:border-line md:pl-5' : ''}`}>
                <dt className="text-sm text-ink-2">{metric.label}</dt>
                <dd className={`mt-1 text-[28px] font-semibold leading-tight tabular-nums ${metric.className}`}>{metric.value}</dd>
              </div>
            ))}
          </dl>
          <PerformanceChart key={active.id} strategy={active} heightClass="h-[300px] lg:h-[420px]" periodInHeader />
          <div className="mt-12 grid gap-8 border-t border-line pb-20 pt-8 xl:grid-cols-[240px_minmax(0,1fr)]">
            <UpdateInfo updatedAt={updatedAt} />
            <Disclaimer />
          </div>
        </div>
      </main>
    </div>
  )
}
