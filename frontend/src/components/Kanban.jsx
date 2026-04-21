import React, { useState, useEffect } from 'react'

const KanbanCard = ({ _id, name, type, complexity, assignedTo, priority, status, onMove, showMove, onClick }) => {
  const priorityColors = {
    High: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    Medium: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Low: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  }

  const isAtRisk = status === 'DRC'
  const isCompleted = status === 'Completed'
  const isUnassigned = !assignedTo?.name

  return (
    <div 
      onClick={() => onClick({ _id, name, type, complexity, assignedTo, priority, status })}
      className={`hover-scale bg-slate-800/80 backdrop-blur-sm border p-4 rounded-2xl shadow-lg transition-all cursor-pointer group relative overflow-hidden ${
        isCompleted ? 'border-emerald-500/30 ring-1 ring-emerald-500/10' : isAtRisk ? 'border-rose-500/30 ring-1 ring-rose-500/10' : 'border-slate-700'
      } hover:border-slate-500 hover:bg-slate-800`}
    >
      {/* Visual Indicator Strips */}
      {isAtRisk && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-600 to-rose-400"></div>}
      {isCompleted && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-600 to-emerald-400"></div>}

      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-wrap gap-2">
          <span className={`text-[10px] uppercase tracking-widest font-black px-2 py-0.5 rounded-md border ${priorityColors[priority] || priorityColors.Medium}`}>
            {priority}
          </span>
          {isAtRisk && (
            <span className="text-[10px] uppercase tracking-widest font-black px-2 py-0.5 rounded-md bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-900/20">
              At Risk
            </span>
          )}
          {isUnassigned && !isCompleted && (
            <span className="text-[10px] uppercase tracking-widest font-black px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse">
              Unassigned
            </span>
          )}
        </div>
        {showMove && (
          <button 
            onClick={(e) => { e.stopPropagation(); onMove(_id, status); }}
            className="flex items-center space-x-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-400 hover:text-white transition-all bg-indigo-500/10 hover:bg-indigo-600 px-2.5 py-1 rounded-md border border-indigo-500/20 hover:border-indigo-500"
          >
            <span>Move</span>
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 5l7 7-7 7" /></svg>
          </button>
        )}
      </div>
      <h4 className={`font-bold text-base mb-1 tracking-tight ${isCompleted ? 'text-emerald-400' : 'text-slate-100'}`}>{name}</h4>
      <p className="text-slate-400 text-xs font-medium mb-5">{type} • {complexity}</p>
      
      <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
        <div className="flex items-center space-x-2.5">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black text-white shadow-inner ${isUnassigned ? 'bg-slate-700' : 'bg-gradient-to-br from-indigo-500 to-indigo-700'}`}>
            {assignedTo?.name ? assignedTo.name.split(' ').map(n => n[0]).join('') : '?'}
          </div>
          <span className={`text-[11px] font-semibold ${isUnassigned ? 'text-slate-500 italic' : 'text-slate-300'}`}>
            {assignedTo?.name || 'Waiting for Assignee'}
          </span>
        </div>
        {isCompleted && (
          <div className="text-emerald-500 text-[11px] font-black uppercase tracking-wider flex items-center">
            <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>
            Done
          </div>
        )}
      </div>
    </div>
  )
}

const KanbanColumn = ({ title, cards, count, onMove, onCardClick, isLast }) => {
  return (
    <div className="flex flex-col h-full bg-slate-900/40 backdrop-blur-sm rounded-[2rem] border border-slate-800/60 p-5 w-84 shrink-0 transition-all">
      <div className="flex items-center justify-between mb-8 px-2">
        <div className="flex items-center space-x-3">
          <h3 className="text-slate-200 font-black text-xs uppercase tracking-[0.2em]">{title}</h3>
          <span className="bg-slate-800 text-slate-400 text-[10px] px-2.5 py-1 rounded-lg font-black border border-slate-700/50">{count}</span>
        </div>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto pr-1 dark-scrollbar">
        {cards.map((card) => (
          <KanbanCard 
            key={card._id} 
            {...card} 
            onMove={onMove} 
            onClick={onCardClick}
            showMove={!isLast}
          />
        ))}
      </div>
    </div>
  )
}

const Kanban = () => {
  const [cards, setCards] = useState([])
  const [engineers, setEngineers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCard, setSelectedCard] = useState(null)
  const [formData, setFormData] = useState({ name: '', type: 'Analog', priority: 'Medium' })

  const API_URL = 'http://localhost:5000/api/blocks'
  const USERS_URL = 'http://localhost:5000/api/users/engineers'
  const columns = ['Not Started', 'In Progress', 'DRC', 'Completed']

  useEffect(() => {
    Promise.all([fetchBlocks(), fetchEngineers()])
      .finally(() => setLoading(false))
  }, [])

  const fetchBlocks = async () => {
    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Failed to fetch blocks')
      const data = await response.json()
      setCards(data)
    } catch (err) {
      setError(err.message)
    }
  }

  const fetchEngineers = async () => {
    try {
      const response = await fetch(USERS_URL)
      if (response.ok) {
        const data = await response.json()
        setEngineers(data)
      }
    } catch (err) {
      console.error('Failed to fetch engineers:', err)
    }
  }

  const handleMoveForward = async (cardId, currentStatus) => {
    const currentIndex = columns.indexOf(currentStatus)
    if (currentIndex === -1 || currentIndex >= columns.length - 1) return

    const nextStatus = columns[currentIndex + 1]

    try {
      const response = await fetch(`${API_URL}/${cardId}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          toStage: nextStatus,
          userId: '65d1234567890abcdef12345'
        })
      })

      if (!response.ok) throw new Error('Failed to update status')
      const updatedCard = await response.json()
      
      setCards(prev => prev.map(c => c._id === cardId ? updatedCard : c))
      if (selectedCard?._id === cardId) setSelectedCard(updatedCard)
    } catch (err) {
      alert(`Error moving block: ${err.message}`)
    }
  }

  const handleAssign = async (engineerId) => {
    if (!selectedCard) return

    try {
      const response = await fetch(`${API_URL}/${selectedCard._id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          engineerId,
          userId: '65d1234567890abcdef12345'
        })
      })

      if (!response.ok) throw new Error('Failed to assign engineer')
      const updatedCard = await response.json()
      
      setCards(prev => prev.map(c => c._id === selectedCard._id ? updatedCard : c))
      setSelectedCard(updatedCard)
    } catch (err) {
      alert(`Error assigning engineer: ${err.message}`)
    }
  }

  const handleCreateBlock = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) return

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          type: formData.type,
          priority: formData.priority,
          userId: '65d1234567890abcdef12345'
        })
      })

      if (!response.ok) throw new Error('Failed to create block')
      const newBlock = await response.json()
      
      setCards([newBlock, ...cards])
      setIsModalOpen(false)
      setFormData({ name: '', type: 'Analog', priority: 'Medium' })
    } catch (err) {
      alert(`Error creating block: ${err.message}`)
    }
  }

  if (loading) return (
    <div className="h-full flex space-x-6 overflow-x-auto p-8 bg-slate-950">
      {[1, 2, 3, 4].map(col => (
        <div key={col} className="w-84 shrink-0 bg-slate-900/40 rounded-[2rem] border border-slate-800/60 p-5 space-y-6">
          <div className="h-6 w-32 bg-slate-800 rounded animate-shimmer"></div>
          {[1, 2, 3].map(card => (
            <div key={card} className="h-40 w-full bg-slate-800/50 rounded-2xl animate-shimmer"></div>
          ))}
        </div>
      ))}
    </div>
  )

  if (error) return (
    <div className="flex-1 flex items-center justify-center flex-col text-slate-400">
      <svg className="w-16 h-16 mb-4 text-rose-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
      <p className="text-lg font-medium text-slate-200">System Unavailable</p>
      <p className="text-sm mt-1">{error}</p>
      <button onClick={() => window.location.reload()} className="mt-6 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors">
        Retry Connection
      </button>
    </div>
  )

  return (
    <div className="h-full flex flex-col relative">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Workflow Kanban</h1>
          <p className="text-slate-400 text-sm mt-1">Connected to Live Backend API</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20 flex items-center space-x-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          <span>New Block</span>
        </button>
      </div>

      <div className="flex-1 flex space-x-6 overflow-x-auto pb-6 scrollbar-hide">
        {columns.map((column, idx) => (
          <div key={column} onClick={() => {}}>
            <KanbanColumn 
              title={column} 
              cards={cards.filter(c => c.status === column)} 
              count={cards.filter(c => c.status === column).length} 
              onMove={handleMoveForward}
              onCardClick={(card) => setSelectedCard(card)}
              isLast={idx === columns.length - 1}
            />
          </div>
        ))}
      </div>

      {/* Card Detail Modal */}
      {selectedCard && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-100">Block Details</h2>
              <button onClick={() => setSelectedCard(null)} className="text-slate-500 hover:text-slate-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold text-slate-100 mb-1">{selectedCard.name}</h3>
                  <p className="text-slate-400">{selectedCard.type} • {selectedCard.complexity}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-800 border border-slate-700 text-slate-300`}>
                  {selectedCard.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Assign Engineer</label>
                  <select 
                    value={selectedCard.assignedTo?._id || ''}
                    onChange={(e) => handleAssign(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Unassigned</option>
                    {engineers.map(eng => (
                      <option key={eng._id} value={eng._id}>{eng.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Priority</label>
                  <div className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 font-medium capitalize">
                    {selectedCard.priority}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800 flex space-x-3">
                <button 
                  onClick={() => setSelectedCard(null)}
                  className="flex-1 px-4 py-3 bg-slate-800 text-slate-300 font-bold rounded-xl hover:bg-slate-700 transition-colors"
                >
                  Close
                </button>
                {columns.indexOf(selectedCard.status) < columns.length - 1 && (
                  <button 
                    onClick={() => handleMoveForward(selectedCard._id, selectedCard.status)}
                    className="flex-[1.5] px-4 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20"
                  >
                    Move Forward
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Block Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-100">Create New Design Block</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleCreateBlock} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Block Name</label>
                <input 
                  autoFocus
                  required
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. LDO_Control_Logic"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Type</label>
                  <select 
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
                  >
                    <option>Analog</option>
                    <option>Digital</option>
                    <option>Mixed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
                  <select 
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex space-x-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-700 text-slate-300 font-medium rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20"
                >
                  Create Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Kanban

