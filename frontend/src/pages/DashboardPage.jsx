import React, { useState, useEffect } from 'react'

const DashboardPage = () => {
  const [blocks, setBlocks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:5000/api/blocks')
      .then(res => res.json())
      .then(data => {
        setBlocks(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to fetch dashboard data:', err)
        setLoading(false)
      })
  }, [])

  const stats = {
    total: blocks.length,
    completed: blocks.filter(b => b.status === 'Completed').length,
    inProgress: blocks.filter(b => b.status === 'In Progress').length,
    drc: blocks.filter(b => b.status === 'DRC').length,
    unassigned: blocks.filter(b => !b.assignedTo?.name).length,
    percentage: blocks.length > 0 ? Math.round((blocks.filter(b => b.status === 'Completed').length / blocks.length) * 100) : 0
  }

  const getInsights = () => {
    const insights = []
    if (stats.drc > 2) insights.push({ type: 'warning', text: 'Bottleneck detected in DRC stage' })
    if (stats.unassigned > 0) insights.push({ type: 'alert', text: `${stats.unassigned} unassigned blocks need attention` })
    if (stats.percentage > 70) insights.push({ type: 'success', text: 'System operating efficiently' })
    if (insights.length === 0) insights.push({ type: 'info', text: 'All systems stable. No immediate action required.' })
    return insights
  }

  if (loading) return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-2 ml-1 animate-shimmer h-3 w-32 rounded bg-slate-200"></div>
      <div className="mb-10 flex space-x-4">
        {[1, 2, 3].map(i => <div key={i} className="h-10 w-48 rounded-full animate-shimmer"></div>)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 h-40 animate-shimmer"></div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 h-48 animate-shimmer"></div>
        ))}
      </div>
    </div>
  )

  const insights = getInsights()

  return (
    <div className="max-w-6xl mx-auto p-8">
      {/* AI Label */}
      <div className="mb-2 ml-1">
        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-violet-500/80 drop-shadow-[0_0_8px_rgba(124,58,237,0.4)]">
          AI Powered Insights
        </span>
      </div>

      {/* System Insight Banner */}
      <div className="mb-10 flex items-center space-x-4 overflow-x-auto pb-4 scrollbar-hide">
        <div className="flex items-center space-x-3 shrink-0 px-5 py-2.5 bg-violet-600/10 border border-violet-500/20 rounded-full shadow-lg shadow-violet-900/10">
          <div className="w-2.5 h-2.5 bg-violet-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(124,58,237,0.8)]"></div>
          <span className="text-[10px] font-black text-violet-400 uppercase tracking-[0.2em]">System Insights</span>
        </div>
        {insights.map((insight, idx) => (
          <div key={idx} className="hover-scale flex items-center space-x-3 shrink-0 px-6 py-2.5 bg-white border border-slate-200 rounded-full shadow-sm cursor-default">
            <span className="text-sm font-semibold text-slate-700">{insight.text}</span>
            {insight.type === 'warning' && <span className="w-2 h-2 bg-rose-500 rounded-full shadow-[0_0_6px_rgba(244,63,94,0.6)]"></span>}
            {insight.type === 'alert' && <span className="w-2 h-2 bg-amber-500 rounded-full shadow-[0_0_6px_rgba(245,158,11,0.6)]"></span>}
            {insight.type === 'success' && <span className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_6px_rgba(16,185,129,0.6)]"></span>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        <div className="hover-scale bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 hover:border-indigo-300 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-bl-full -mr-10 -mt-10 group-hover:bg-indigo-100 transition-colors"></div>
          <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Total Blocks</h3>
          <div className="flex items-baseline space-x-3">
            <p className="text-5xl font-black text-slate-900 tracking-tighter">{stats.total}</p>
            <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg uppercase tracking-wider">Live System</span>
          </div>
        </div>
        <div className="hover-scale bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 hover:border-rose-300 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50/50 rounded-bl-full -mr-10 -mt-10 group-hover:bg-rose-100 transition-colors"></div>
          <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Active DRC</h3>
          <div className="flex items-baseline space-x-3">
            <p className="text-5xl font-black text-slate-900 tracking-tighter">{stats.drc}</p>
            <span className={`text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-wider ${stats.drc > 5 ? 'text-rose-600 bg-rose-50' : 'text-emerald-600 bg-emerald-50'}`}>
              {stats.drc > 5 ? 'Critical' : 'Nominal'}
            </span>
          </div>
        </div>
        <div className="hover-scale bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 hover:border-indigo-300 transition-all group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-bl-full -mr-10 -mt-10 group-hover:bg-indigo-100 transition-colors"></div>
          <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Project Completion</h3>
          <div className="flex items-baseline space-x-3">
            <p className="text-5xl font-black text-slate-900 tracking-tighter">{stats.percentage}%</p>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Milestone 1</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        <div className="hover-scale bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 hover:border-indigo-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 shadow-inner">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Completed</h3>
          <p className="text-3xl font-black text-slate-900 tracking-tight">{stats.completed}</p>
        </div>
        <div className="hover-scale bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 hover:border-amber-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-6 shadow-inner">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">In Progress</h3>
          <p className="text-3xl font-black text-slate-900 tracking-tight">{stats.inProgress}</p>
        </div>
        <div className="hover-scale bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 hover:border-emerald-200 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 shadow-inner">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">System Health</h3>
          <p className="text-3xl font-black text-emerald-600 tracking-tight">Optimal</p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-800 p-12 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-indigo-600/20 transition-all duration-700"></div>
        <h2 className="text-3xl font-black mb-6 text-white tracking-tighter">Welcome to NeutroLayout</h2>
        <p className="text-slate-400 text-lg leading-relaxed max-w-2xl font-medium">
          Your intelligent workflow optimization platform for analog IC design.
          Start by exploring your dashboard or check your pending assignments.
        </p>
      </div>
    </div>
  )
}

export default DashboardPage
