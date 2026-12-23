import SiteHeader from './SiteHeader.jsx'

const WRAP = 'mx-auto w-full max-w-[1240px] px-4 md:px-6 lg:px-8'

// 內容頁外框：導覽列、靠左頁首、內容
export default function PageShell({ eyebrow, title, titleId, description, meta, back, actions, children }) {
  return (
    <div className="font-biz min-h-screen bg-white text-ink">
      <SiteHeader />
      <main>
        <header className="border-b border-line">
          <div className={`${WRAP} py-8 lg:py-12`}>
            {back ? <div className="mb-3">{back}</div> : null}
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
              <div className="min-w-0">
                {eyebrow ? <p className="mb-2 text-sm text-ink-2">{eyebrow}</p> : null}
                <h1 id={titleId} className="scroll-mt-4 text-[26px] font-semibold leading-tight lg:text-[36px]">{title}</h1>
                {description ? <p className="mt-3 max-w-[46em] text-[15px] leading-relaxed text-ink-2 lg:text-base">{description}</p> : null}
                {meta ? <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm tabular-nums text-ink-2">{meta}</div> : null}
              </div>
              {actions}
            </div>
          </div>
        </header>
        <div className={`${WRAP} pb-20`}>{children}</div>
      </main>
    </div>
  )
}

// 左標題、右內容；區塊之間只用一條線分隔
export function PageSection({ title, aside, children }) {
  return (
    <section className="grid gap-x-8 gap-y-5 border-b border-line py-10 last:border-b-0 lg:grid-cols-12 lg:py-14">
      <div className="lg:col-span-3">
        <h2 className="text-lg font-semibold leading-snug lg:text-xl">{title}</h2>
        {aside}
      </div>
      <div className="min-w-0 lg:col-span-9">{children}</div>
    </section>
  )
}

export function StatRow({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
      {items.map(item => (
        <div key={item.label} className="border-l border-line pl-4">
          <dt className="text-sm text-ink-2">{item.label}</dt>
          <dd className={`mt-1 text-2xl font-semibold leading-tight tabular-nums lg:text-[28px] ${item.className ?? 'text-ink'}`}>{item.value}</dd>
          {item.sub ? <dd className="mt-1 text-[13px] tabular-nums text-ink-2">{item.sub}</dd> : null}
        </div>
      ))}
    </dl>
  )
}

export function Notice({ tone = 'info', children }) {
  return <div role={tone === 'error' ? 'alert' : undefined} className={`py-8 text-[15px] ${tone === 'error' ? 'text-loss' : 'text-ink-2'}`}>{children}</div>
}
