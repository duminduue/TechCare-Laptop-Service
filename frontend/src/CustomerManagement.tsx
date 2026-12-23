import { useEffect, useMemo, useState } from 'react'\nimport './CustomerManagement.css'

type Customer = {
  _id: string; customerId: string; name: string; phone: string; email: string
  address: string; notes: string; totalRepairs: number; activeRepairs: number
  totalRepairCost: number; repeatCustomer: boolean
}
type Repair = { _id: string; jobId: string; brand: string; model: string; status: string; cost: number; date: string; fault: string }
type Form = { name: string; phone: string; email: string; address: string; notes: string }
const API = 'http://localhost:5000/api/customers'
const emptyForm: Form = { name: '', phone: '', email: '', address: '', notes: '' }

function CustomerManagement() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<Form>(emptyForm)
  const [editing, setEditing] = useState<Customer | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState<Customer | null>(null)
  const [history, setHistory] = useState<Repair[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadCustomers = async () => {
    try {
      setLoading(true); setError('')
      const response = await fetch(API)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load customers.')
      setCustomers(data)
    } catch (e) { setError(e instanceof Error ? e.message : 'Customer loading failed.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void loadCustomers() }, [])

  const filtered = useMemo(() => customers.filter(c =>
    `${c.customerId} ${c.name} ${c.phone} ${c.email} ${c.address}`.toLowerCase().includes(search.toLowerCase())
  ), [customers, search])
  const totalSpend = customers.reduce((sum, c) => sum + c.totalRepairCost, 0)
  const repeatCount = customers.filter(c => c.repeatCustomer).length

  const openAdd = () => { setEditing(null); setForm(emptyForm); setShowForm(true); setError(''); setSuccess('') }
  const openEdit = (c: Customer) => { setEditing(c); setForm({ name: c.name, phone: c.phone, email: c.email || '', address: c.address || '', notes: c.notes || '' }); setShowForm(true); setError(''); setSuccess('') }
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError(''); setSuccess('')
    try {
      const response = await fetch(editing ? `${API}/${editing._id}` : API, {
        method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form)
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Unable to save customer.')
      setShowForm(false); setEditing(null); setForm(emptyForm); setSuccess(editing ? 'Customer updated successfully.' : 'Customer registered successfully.')
      await loadCustomers()
    } catch (e) { setError(e instanceof Error ? e.message : 'Save failed.') }
    finally { setSaving(false) }
  }
  const remove = async (c: Customer) => {
    if (!window.confirm(`Delete customer ${c.name}? This is allowed only if no repair history exists.`)) return
    try {
      const response = await fetch(`${API}/${c._id}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Unable to delete customer.')
      setSuccess('Customer deleted.'); await loadCustomers()
    } catch (e) { setError(e instanceof Error ? e.message : 'Delete failed.') }
  }
  const showHistory = async (c: Customer) => {
    setSelected(c); setHistory([]); setError('')
    try {
      const response = await fetch(`${API}/${c._id}/repairs`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load repair history.')
      setHistory(data)
    } catch (e) { setError(e instanceof Error ? e.message : 'History loading failed.') }
  }

  return <div className="customer-page">
    <header className="topbar">
      <div><h1>Customer Management</h1><p>Register customers, manage profiles and review repair history.</p></div>
      <button className="primary-btn" onClick={openAdd}>+ Add Customer</button>
    </header>
    <section className="stats customer-stats">
      <div className="card"><p>Total Customers</p><h2>{customers.length}</h2><span>Registered profiles</span></div>
      <div className="card"><p>Repeat Customers</p><h2>{repeatCount}</h2><span>More than one repair</span></div>
      <div className="card"><p>Active Repairs</p><h2>{customers.reduce((s,c)=>s+c.activeRepairs,0)}</h2><span>Currently in service</span></div>
      <div className="card"><p>Repair Value</p><h2>LKR {totalSpend.toLocaleString()}</h2><span>Sum of customer repair costs</span></div>
    </section>
    {error && <div className="customer-alert error">{error}</div>}
    {success && <div className="customer-alert success">{success}</div>}
    {showForm && <section className="panel customer-form-panel">
      <h2>{editing ? 'Edit Customer' : 'Register Customer'}</h2>
      <form className="customer-form" onSubmit={save}>
        <label>Full Name *<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Customer full name"/></label>
        <label>Phone Number *<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="07X XXX XXXX"/></label>
        <label>Email<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="customer@email.com"/></label>
        <label>Address<input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Customer address"/></label>
        <label className="wide">Notes<textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Optional customer notes"/></label>
        <div className="customer-form-actions"><button type="button" className="secondary-btn" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary-btn" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save Changes' : 'Register Customer'}</button></div>
      </form>
    </section>}
    {selected && <section className="panel customer-history">
      <div className="customer-history-heading"><div><h2>Repair History — {selected.name}</h2><p>{selected.customerId} · {selected.phone}</p></div><button className="secondary-btn" onClick={()=>setSelected(null)}>Close</button></div>
      {history.length ? <table><thead><tr><th>Job ID</th><th>Device</th><th>Issue</th><th>Status</th><th>Cost</th><th>Date</th></tr></thead><tbody>{history.map(r=><tr key={r._id}><td>{r.jobId}</td><td>{r.brand} {r.model}</td><td>{r.fault}</td><td><span className="status">{r.status}</span></td><td>LKR {(Number(r.cost)||0).toLocaleString()}</td><td>{r.date || '—'}</td></tr>)}</tbody></table> : <p>No repair history found for this customer.</p>}
    </section>}
    <section className="panel">
      <div className="customer-list-heading"><h2>Customers <span className="customer-count">{filtered.length}</span></h2><input className="customer-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, ID, phone or email…"/></div>
      {loading ? <p>Loading customer records…</p> : filtered.length ? <div className="customer-table-wrap"><table><thead><tr><th>Customer ID</th><th>Customer</th><th>Contact</th><th>Repairs</th><th>Active</th><th>Repair Value</th><th>Customer Type</th><th>Actions</th></tr></thead><tbody>{filtered.map(c=><tr key={c._id}><td><strong>{c.customerId}</strong></td><td><strong>{c.name}</strong><small>{c.email || 'No email'}</small></td><td>{c.phone}<small>{c.address || 'No address'}</small></td><td>{c.totalRepairs}</td><td>{c.activeRepairs}</td><td>LKR {(c.totalRepairCost||0).toLocaleString()}</td><td>{c.repeatCustomer ? <span className="customer-tag repeat">Repeat</span> : <span className="customer-tag">New</span>}</td><td><div className="customer-actions"><button onClick={()=>void showHistory(c)}>History</button><button onClick={()=>openEdit(c)}>Edit</button><button className="danger" onClick={()=>void remove(c)}>Delete</button></div></td></tr>)}</tbody></table></div> : <p>No customers found. Add your first customer or adjust search.</p>}
    </section>
  </div>
}
export default CustomerManagement
