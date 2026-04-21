import React from 'react'

const AssignmentsPage = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50">
      <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">My Assignments</h1>
      <p className="text-slate-500 max-w-md">
        Track your specific design blocks and assigned tasks. This feature is coming soon to NeutroLayout.
      </p>
      <div className="mt-8 px-6 py-2 bg-slate-200 text-slate-600 rounded-full text-sm font-medium">
        Feature In Development
      </div>
    </div>
  )
}

export default AssignmentsPage
