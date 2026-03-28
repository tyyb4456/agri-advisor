// farmer-portal/src/App.jsx
import { useState } from 'react'
import RegisterPage from './pages/RegisterPage'
import SuccessPage from './pages/SuccessPage'
import DiseaseScanPage from './pages/DiseaseScanPage'
import AdvisoryHistoryPage from './pages/AdvisoryHistoryPage'

const REGISTERED_TABS = [
  {
    id: 'scan',
    label: 'بیماری اسکین',
    sub: 'Disease Scan',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor"
           strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07
             4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012
             2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
      </svg>
    ),
  },
  {
    id: 'history',
    label: 'تاریخ',
    sub: 'History',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor"
           strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0
             00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2
             0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/>
      </svg>
    ),
  },
]

export default function App() {
  const [activeTab, setActiveTab]     = useState('scan')
  const [showSuccess, setShowSuccess] = useState(false)

  // Persisted in localStorage — returning farmers skip registration entirely
  const [farmerPhone, setFarmerPhone] = useState(
    () => localStorage.getItem('farmerPhone') || ''
  )

  const isRegistered = Boolean(farmerPhone)

  function handleRegistrationSuccess(farmer) {
    setFarmerPhone(farmer.phone_number)
    localStorage.setItem('farmerPhone', farmer.phone_number)
    setShowSuccess(true)
    window.scrollTo(0, 0)
  }

  function handleRegisterAnother() {
    localStorage.removeItem('farmerPhone')
    setFarmerPhone('')
    setShowSuccess(false)
    setActiveTab('scan')
  }

  // ── Unregistered: show only the registration flow ─────────
  if (!isRegistered) {
    if (showSuccess) {
      return (
        <SuccessPage
          farmer={{ phone_number: farmerPhone }}
          onRegisterAnother={handleRegisterAnother}
          onGoToScan={() => {
            setShowSuccess(false)
            setActiveTab('scan')
          }}
          onGoToHistory={() => {
            setShowSuccess(false)
            setActiveTab('history')
          }}
        />
      )
    }
    // Clean full-screen registration — no tabs, no chrome
    return <RegisterPage onSuccess={handleRegistrationSuccess} />
  }

  // ── Registered: show only Scan + History ─────────────────
  return (
    <div className="min-h-screen bg-green-50">

      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-md mx-auto px-2 flex">
          {REGISTERED_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-center transition-colors border-b-2
                          flex flex-col items-center gap-0.5 ${
                activeTab === tab.id
                  ? 'border-green-600 text-green-700'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              <span className={activeTab === tab.id ? 'text-green-600' : 'text-gray-400'}>
                {tab.icon}
              </span>
              <span className="text-xs font-bold leading-tight">{tab.label}</span>
              <span className="text-xs opacity-60 leading-tight">{tab.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'scan'    && <DiseaseScanPage farmerPhone={farmerPhone} />}
      {activeTab === 'history' && <AdvisoryHistoryPage farmerPhone={farmerPhone} />}

    </div>
  )
}