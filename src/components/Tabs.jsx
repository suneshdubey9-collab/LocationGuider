function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = activeTab === tab.id

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
              isActive
                ? 'border-ink bg-ink text-white shadow-soft'
                : 'border-ink/10 bg-white text-ink/70 hover:border-saffron/40 hover:text-ink'
            }`}
          >
            <Icon size={16} />
            {tab.label}
            <span className={`rounded-full px-2 py-0.5 text-xs ${isActive ? 'bg-white/15 text-white' : 'bg-saffron/10 text-clay'}`}>
              {tab.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
