import React from 'react'

const ApprovalsPage = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50">
      <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Approvals & Reviews</h1>
      <p className="text-slate-500 max-w-md">
        Review design blocks submitted for approval and manage sign-offs. This feature is coming soon.
      </p>
      <div className="mt-8 px-6 py-2 bg-slate-200 text-slate-600 rounded-full text-sm font-medium">
        Manager Role Required
      </div>
    </div>
  )
}

export default ApprovalsPage
