import React from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import Kanban from './components/Kanban'
import DashboardPage from './pages/DashboardPage'
import AssignmentsPage from './pages/AssignmentsPage'
import ApprovalsPage from './pages/ApprovalsPage'

const Layout = ({ children }) => {
  const location = useLocation()
  
  const getPathName = () => {
    switch(location.pathname) {
      case '/': return 'Project Overview'
      case '/kanban': return 'Workflow Board'
      case '/assignments': return 'My Tasks'
      case '/approvals': return 'Review Center'
      default: return 'Overview'
    }
  }

  const handleNewSpec = () => {
    alert('Create New Spec feature is coming soon!')
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-6 text-2xl font-bold border-b border-slate-700">
          NeutroLayout
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <NavLink 
            to="/" 
            className={({ isActive }) => `block p-3 rounded transition-colors ${isActive ? 'bg-slate-800 text-white shadow-lg shadow-black/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            Dashboard
          </NavLink>
          <NavLink 
            to="/kanban" 
            className={({ isActive }) => `block p-3 rounded transition-colors ${isActive ? 'bg-slate-800 text-white shadow-lg shadow-black/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            Kanban
          </NavLink>
          <NavLink 
            to="/assignments" 
            className={({ isActive }) => `block p-3 rounded transition-colors ${isActive ? 'bg-slate-800 text-white shadow-lg shadow-black/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            Assignments
          </NavLink>
          <NavLink 
            to="/approvals" 
            className={({ isActive }) => `block p-3 rounded transition-colors ${isActive ? 'bg-slate-800 text-white shadow-lg shadow-black/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            Approvals
          </NavLink>
        </nav>
        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center">
              JD
            </div>
            <div>
              <div className="text-sm font-medium">John Doe</div>
              <div className="text-xs text-slate-400">IC Engineer</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-slate-400">Dashboard</span>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-700">{getPathName()}</span>
          </div>

          <div className="flex items-center space-x-6">
            {/* Simple Search */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search specs..." 
                className="w-64 pl-4 pr-10 py-1.5 text-sm bg-slate-100 border-transparent rounded-full focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                onChange={(e) => console.log('Searching for:', e.target.value)}
              />
            </div>
            
            <div className="flex items-center space-x-3 border-l pl-6 border-slate-200">
              <button className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              </button>
              <button 
                onClick={handleNewSpec}
                className="px-4 py-1.5 bg-slate-900 text-white text-sm font-medium rounded hover:bg-slate-800 transition-colors"
              >
                New Spec
              </button>
            </div>
          </div>
        </nav>

        <div className={`flex-1 overflow-y-auto ${location.pathname === '/kanban' ? 'bg-slate-950 p-8' : 'bg-slate-50'}`}>
          {children}
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/kanban" element={<Kanban />} />
          <Route path="/assignments" element={<AssignmentsPage />} />
          <Route path="/approvals" element={<ApprovalsPage />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
