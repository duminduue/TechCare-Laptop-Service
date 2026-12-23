import { useEffect, useMemo, useState } from 'react'

type Repair = {
  _id: string; jobId: string; customer: string; phone: string; brand: string;
  model: string; fault: string; diagnosis: string; status: string; cost: number; date: string
}
type Customer = {
  _id: string; customerId: string; name: string; phone: string; email: string; address: string;
  totalRepairs?: number; activeRepairs?: number; totalRepairCost?: number; repeatCustomer?: boolean
}
type History = { customer: Customer; repairs: Repair[]; totalRepairs: number; activeRepairs: number; totalRepairCost: number; repeatCustomer: boolean }
const API = 'http://localhost:5000/api/customers'
const blank = { name: '', phone: '', email: '', address: '' }
const activeStatuses = ['Received','Diagnosing','Waiting','Repairing','Ready']

export default function CustomerManagement() {
  const [customers,setCustomers] = useState<Customer[]>([])
  const [search,setSearch] = useState('')
  const [filter,setFilter] = useState('All')
  const [modal,setModal] = useState(false)
  const [editing,setEditing] = useState<Customer|null>(null)
  const [form,setForm] = useState(blank)
  const [history,setHistory] = useState<History|null>(null)
  const [error,setError] = useState('')
  const [success,setSuccess] = useState('')
  const [loading,setLoading] = useState(true)
  const [saving,setSaving] = useState(false)

  const load = async () => {
    try { setLoading(true); const r=await fetch(API); if(!r.ok) throw new Error('Unable to load customers'); setCustomers(await r.json()); setError('') }
    catch(e) { setError(e instanceof Error ? e.message : 'Server connection failed') }
    finally { setLoading(false) }
  }
  useEffect(()=>{ void load() },[])
  const filtered = useMemo(()=>customers.filter(c=>{
    const match=`${c.customerId} ${c.name} ${c.phone} ${c.email} ${c.address}`.toLowerCase().includes(search.toLowerCase())
    return match && (filter==='All' || (filter==='Repeat' && c.repeatCustomer) || (filter==='Active' && (c.activeRepairs||0)>0) || (filter==='No Repairs' && (c.totalRepairs||0)===0))
  }),[customers,search,filter])
  const openNew=()=>{setEditing(null);setForm(blank);setError('');setModal(true)}
  const openEdit=(c:Customer)=>{setEditing(c);setForm({name:c.name,phone:c.phone,email:c.email||'',address:c.address||''});setError('');setModal(true)}
  const save=async(e:React.FormEvent)=>{e.preventDefault();try{setSaving(true);setError('');const r=await fetch(editing?`${API}/${editing._id}`:API,{method:editing?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});const data=await r.json();if(!r.ok)throw new Error(data.message||'Save failed');setSuccess(editing?'Customer updated':'Customer registered');setModal(false);await load()}catch(e){setError(e instanceof Error?e.message:'Save failed')}finally{setSaving(false)}}
  const remove=async(c:Customer)=>{if(!confirm(`Delete ${c.name}? Existing repair records will be preserved.`))return;try{const r=await fetch(`${API}/${c._id}`,{method:'DELETE'});const d=await r.json();if(!r.ok)throw new Error(d.message);setSuccess('Customer deleted');await load()}catch(e){setError(e instanceof Error?e.message:'Delete failed')}}
  const showHistory=async(c:Customer)=>{try{const r=await fetch(`${API}/${c._id}/history`);const d=await r.json();if(!r.ok)throw new Error(d.message);setHistory(d)}catch(e){setError(e instanceof Error?e.message:'History load failed')}}
  return <div className="repair-page">
    <div className="repair-header"><div><h1>Customer Management</h1><p>Register customers and track their service history.</p></div><button className="primary-btn" onClick={openNew}>+ New Customer</button></div>
    {error&&<div className="customer-alert error">{error}</div>}{success&&<div className="customer-alert success">{success}<button onClick={()=>setSuccess('')}>×</button></div>}
    <div className="customer-stats"><div className="card"><p>Total Customers</p><h2>{customers.length}</h2></div><div className="card"><p>Repeat Customers</p><h2>{customers.filter(c=>c.repeatCustomer).length}</h2></div><div className="card"><p>Active Repair Customers</p><h2>{customers.filter(c=>(c.activeRepairs||0)>0).length}</h2></div></div>
    <div className="panel customer-toolbar"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search ID, name, phone, email or address…"/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Repeat</option><option>Active</option><option>No Repairs</option></select></div>
    <div className="panel"><h3>Customers ({filtered.length})</h3>{loading?<p>Loading customers…</p>:filtered.length===0?<p>No matching customers found.</p>:<div className="customer-table-wrap"><table><thead><tr><th>Customer ID</th><th>Name</th><th>Phone</th><th>Email</th><th>Total Repairs</th><th>Active</th><th>Repair Cost</th><th>Type</th><th>Actions</th></tr></thead><tbody>{filtered.map(c=><tr key={c._id}><td>{c.customerId}</td><td>{c.name}</td><td>{c.phone}</td><td>{c.email||'—'}</td><td>{c.totalRepairs||0}</td><td>{c.activeRepairs||0}</td><td>LKR {(c.totalRepairCost||0).toLocaleString()}</td><td>{c.repeatCustomer?<span className="customer-tag">Repeat</span>:'New'}</td><td><div className="customer-actions"><button onClick={()=>void showHistory(c)}>View</button><button onClick={()=>openEdit(c)}>Edit</button><button className="danger" onClick={()=>void remove(c)}>Delete</button></div></td></tr>)}</tbody></table></div>}</div>
    {modal&&<div className="customer-overlay"><form className="customer-modal" onSubmit={save}><h2>{editing?'Edit Customer':'Register Customer'}</h2>{editing&&<label>Customer ID<input value={editing.customerId} readOnly/></label>}<label>Full Name *<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Phone *<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Email<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Address<textarea rows={3} value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></label>{error&&<p className="customer-alert error">{error}</p>}<div className="customer-actions"><button type="button" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" disabled={saving}>{saving?'Saving…':'Save Customer'}</button></div></form></div>}
    {history&&<div className="customer-overlay"><div className="customer-modal wide"><button className="customer-close" onClick={()=>setHistory(null)}>✕</button><h2>{history.customer.name} — Repair History</h2><p>{history.customer.customerId} · {history.customer.phone} · {history.customer.email}</p><div className="customer-stats"><div className="card"><p>Total Repairs</p><h2>{history.totalRepairs}</h2></div><div className="card"><p>Active Repairs</p><h2>{history.activeRepairs}</h2></div><div className="card"><p>Total Repair Cost</p><h2>LKR {history.totalRepairCost.toLocaleString()}</h2></div><div className="card"><p>Customer Status</p><h2>{history.repeatCustomer?'Repeat':'New'}</h2></div></div><h3>Repair Jobs</h3>{history.repairs.length===0?<p>No repair jobs currently linked by customer name and phone.</p>:<div className="customer-table-wrap"><table><thead><tr><th>Job ID</th><th>Date</th><th>Device</th><th>Reported Fault</th><th>Status</th><th>Cost</th></tr></thead><tbody>{history.repairs.map(r=><tr key={r._id}><td>{r.jobId}</td><td>{r.date}</td><td>{r.brand} {r.model}</td><td>{r.fault}</td><td>{r.status}</td><td>LKR {(Number(r.cost)||0).toLocaleString()}</td></tr>)}</tbody></table></div>}</div></div>}
  </div>
}
