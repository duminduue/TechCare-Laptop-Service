import { useEffect, useState } from 'react'

import RepairManagement from './RepairManagement'
import InventoryManagement from './InventoryManagement'
import AIIntelligence from './AIIntelligence'
import CustomerManagement from './CustomerManagement'

import './App.css'

type Repair = {
  _id: string
  jobId: string
  customer: string
  phone: string
  brand: string
  model: string
  serial: string
  fault: string
  diagnosis: string
  status: string
  cost: number
  date: string
}

const REPAIR_API =
  'http://localhost:5000/api/repairs'

function App() {
  const [activePage, setActivePage] =
    useState('Dashboard')

  const [repairs, setRepairs] =
    useState<Repair[]>([])

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState('')

  const menuItems = [
    'Dashboard',
    'Repairs',
    'Inventory',
    'Customers',
    'Technicians',
    'Invoices',
    'Analytics',
    'AI Intelligence',
    'Settings',
  ]

  const loadRepairs = async () => {
    try {
      setLoading(true)

      const response =
        await fetch(REPAIR_API)

      if (!response.ok) {
        throw new Error(
          'Failed to load repairs'
        )
      }

      const data =
        await response.json()

      setRepairs(data)
      setError('')
    } catch (err) {
      console.error(err)

      setError(
        'Unable to connect to TechCare backend.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRepairs()
  }, [])

  const totalRepairs =
    repairs.length

  const pendingRepairs =
    repairs.filter(
      (repair) =>
        repair.status !==
          'Completed' &&
        repair.status !==
          'Delivered' &&
        repair.status !==
          'Cancelled'
    ).length

  const completedRepairs =
    repairs.filter(
      (repair) =>
        repair.status ===
        'Completed'
    ).length

  const totalRevenue =
    repairs.reduce(
      (total, repair) =>
        total +
        (Number(repair.cost) || 0),
      0
    )

  const recentRepairs =
    repairs.slice(0, 5)

  return (
    <div className="app">

      {/* =========================
          SIDEBAR
      ========================== */}

      <aside className="sidebar">

        <h2>⚙️ TechCare</h2>

        <p className="menu-title">
          MAIN MENU
        </p>

        <nav>

          {menuItems.map(
            (item) => (
              <button
                key={item}
                className={`nav-item ${
                  activePage === item
                    ? 'active'
                    : ''
                }`}
                onClick={() =>
                  setActivePage(item)
                }
              >

                {item ===
                  'Dashboard' &&
                  '▦ '}

                {item ===
                  'Repairs' &&
                  '💻 '}

                {item ===
                  'Inventory' &&
                  '📦 '}

                {item ===
                  'Customers' &&
                  '👥 '}

                {item ===
                  'Technicians' &&
                  '🧑‍🔧 '}

                {item ===
                  'Invoices' &&
                  '🧾 '}

                {item ===
                  'Analytics' &&
                  '📊 '}

                {item ===
                  'AI Intelligence' &&
                  '🤖 '}

                {item ===
                  'Settings' &&
                  '⚙️ '}

                {item}

              </button>
            )
          )}

        </nav>

      </aside>

      {/* =========================
          MAIN
      ========================== */}

      <main className="main">

        {/* =========================
            REPAIRS
        ========================== */}

        {activePage ===
          'Repairs' && (
          <RepairManagement />
        )}

        {/* =========================
            INVENTORY
        ========================== */}

        {activePage ===
          'Inventory' && (
          <InventoryManagement />
        )}

        {activePage === 'Customers' && <CustomerManagement />}

        {/* =========================
            AI INTELLIGENCE
        ========================== */}

        {activePage ===
          'Customers' && (
          <CustomerManagement />
        )}

        {activePage ===
          'AI Intelligence' && (
          <AIIntelligence />
        )}

        {/* =========================
            DASHBOARD
        ========================== */}

        {activePage ===
          'Dashboard' && (
          <>

            <header className="topbar">

              <div>

                <h1>
                  Dashboard
                </h1>

                <p>
                  Welcome back! Here's
                  your service center
                  overview.
                </p>

              </div>

              <button className="profile">
                Admin 👤
              </button>

            </header>

            {error && (
              <div
                style={{
                  background:
                    '#fee2e2',
                  color:
                    '#991b1b',
                  padding:
                    '12px 16px',
                  borderRadius:
                    '8px',
                  marginBottom:
                    '20px',
                }}
              >
                {error}
              </div>
            )}

            {loading ? (
              <div className="panel">

                <p>
                  Loading dashboard...
                </p>

              </div>
            ) : (
              <>

                {/* =========================
                    STATS
                ========================== */}

                <section className="stats">

                  <div className="card">

                    <p>
                      Total Repairs
                    </p>

                    <h2>
                      {totalRepairs}
                    </h2>

                    <span>
                      All registered
                      jobs
                    </span>

                  </div>

                  <div className="card">

                    <p>
                      Pending Repairs
                    </p>

                    <h2>
                      {pendingRepairs}
                    </h2>

                    <span>
                      Awaiting
                      completion
                    </span>

                  </div>

                  <div className="card">

                    <p>
                      Total Repair Value
                    </p>

                    <h2>
                      LKR{' '}
                      {totalRevenue.toLocaleString()}
                    </h2>

                    <span>
                      Registered
                      repair value
                    </span>

                  </div>

                  <div className="card">

                    <p>
                      Completed Repairs
                    </p>

                    <h2>
                      {completedRepairs}
                    </h2>

                    <span>
                      Completed jobs
                    </span>

                  </div>

                </section>

                {/* =========================
                    CONTENT
                ========================== */}

                <section className="content-grid">

                  <div className="panel">

                    <h3>
                      Recent Repair Jobs
                    </h3>

                    {recentRepairs.length ===
                    0 ? (
                      <p>
                        No repair jobs
                        registered yet.
                      </p>
                    ) : (
                      <table>

                        <thead>

                          <tr>

                            <th>
                              Job ID
                            </th>

                            <th>
                              Customer
                            </th>

                            <th>
                              Laptop
                            </th>

                            <th>
                              Status
                            </th>

                          </tr>

                        </thead>

                        <tbody>

                          {recentRepairs.map(
                            (
                              repair
                            ) => (
                              <tr
                                key={
                                  repair._id
                                }
                              >

                                <td>

                                  <strong>
                                    {
                                      repair.jobId
                                    }
                                  </strong>

                                </td>

                                <td>
                                  {
                                    repair.customer
                                  }
                                </td>

                                <td>

                                  {
                                    repair.brand
                                  }{' '}

                                  {
                                    repair.model
                                  }

                                </td>

                                <td>

                                  <span className="status">

                                    {
                                      repair.status
                                    }

                                  </span>

                                </td>

                              </tr>
                            )
                          )}

                        </tbody>

                      </table>
                    )}

                  </div>

                  <div className="panel">

                    <h3>
                      TechCare Insights
                    </h3>

                    <div className="insight">

                      <strong>
                        📊 Repair Activity
                      </strong>

                      <p>
                        {totalRepairs}{' '}
                        repair jobs
                        registered.
                      </p>

                    </div>

                    <div className="insight">

                      <strong>
                        🔧 Active Repairs
                      </strong>

                      <p>
                        {pendingRepairs}{' '}
                        jobs are
                        currently
                        active.
                      </p>

                    </div>

                    <div className="insight">

                      <strong>
                        💰 Repair Value
                      </strong>

                      <p>
                        LKR{' '}
                        {totalRevenue.toLocaleString()}
                      </p>

                    </div>

                  </div>

                </section>

                <footer>
                  TechCare Service
                  Management System ·
                  MongoDB Connected
                </footer>

              </>
            )}

          </>
        )}

        {/* =========================
            OTHER MODULES
        ========================== */}

        {activePage !==
          'Dashboard' &&
          activePage !==
            'Repairs' &&
          activePage !==
            'Inventory' &&
          activePage !==
            'AI Intelligence' &&
          activePage !==
            'Customers' && (

          <div className="panel">

            <h1>
              {activePage}
            </h1>

            <p>
              This module is coming
              soon.
            </p>

          </div>

        )}

      </main>

    </div>
  )
}

export default App