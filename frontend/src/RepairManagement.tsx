import { useEffect, useState } from 'react'

type CustomerOption = { _id: string; customerId: string; name: string; phone: string }

type InventoryItem = {
  _id: string
  partName: string
  category: string
  brand: string
  partNumber: string
  quantity: number
  reorderLevel: number
  unitPrice: number
}

type RepairPart = {
  inventoryId: string
  partName: string
  quantity: number
  unitPrice: number
}

type Repair = {
  _id: string
  customerId?: string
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
  partsUsed: RepairPart[]
  aiPrediction?: string
  aiConfidence?: number | null
  aiModelVersion?: string
  aiDataSource?: string
  aiTopPredictions?: AIPrediction[]
  aiDiagnosisText?: string
  aiRecommendedChecks?: string[]
  aiRecommendedParts?: string[]
  aiEstimatedCost?: { min: number; max: number; currency?: string } | null
}

type RepairForm = {
  customerId: string
  customer: string
  phone: string
  brand: string
  model: string
  serial: string
  fault: string
  diagnosis: string
  status: string
  cost: string
  date: string
}

type AIPrediction = {
  category: string
  confidence: number
}

type AIDiagnosis = {
  success: boolean
  input: {
    brand: string
    model: string
    fault: string
  }
  diagnosis: string
  prediction?: string
  checks: string[]
  recommendedParts: string[]
  estimatedCost: {
    min: number
    max: number
    currency: string
  }
  confidence: number
  topPredictions: AIPrediction[]
  mlModel?: string
  aiType?: string
  modelVersion?: string
  dataSource?: string
  message: string
  rawPrediction?: {
    topPredictions?: AIPrediction[]
  }
}

const API_URL =
  'http://localhost:5000/api/repairs'

const CUSTOMER_URL = 'http://localhost:5000/api/customers'

const INVENTORY_URL =
  'http://localhost:5000/api/inventory'

const AI_DIAGNOSIS_URL =
  'http://localhost:5000/api/ai/diagnose'

const statusOptions = [
  'Received',
  'Diagnosing',
  'Waiting',
  'Repairing',
  'Ready',
  'Completed',
  'Delivered',
  'Cancelled',
]

const emptyForm: RepairForm = {
  customerId: '',
  customer: '',
  phone: '',
  brand: '',
  model: '',
  serial: '',
  fault: '',
  diagnosis: '',
  status: 'Received',
  cost: '',
  date: new Date()
    .toISOString()
    .split('T')[0],
}

function RepairManagement() {
  const [repairs, setRepairs] =
    useState<Repair[]>([])

  const [customers, setCustomers] = useState<CustomerOption[]>([])

  const [inventory, setInventory] =
    useState<InventoryItem[]>([])

  const [showForm, setShowForm] =
    useState(false)

  const [editingRepair, setEditingRepair] =
    useState<Repair | null>(null)

  const [selectedParts, setSelectedParts] =
    useState<RepairPart[]>([])

  const [search, setSearch] =
    useState('')

  const [loading, setLoading] =
    useState(true)

  const [saving, setSaving] =
    useState(false)

  const [error, setError] =
    useState('')

  const [success, setSuccess] =
    useState('')

  const [form, setForm] =
    useState<RepairForm>(
      emptyForm
    )

  const [aiDiagnosis, setAiDiagnosis] =
    useState<AIDiagnosis | null>(null)

  const [aiLoading, setAiLoading] =
    useState(false)

  const [showAIResult, setShowAIResult] =
    useState(false)

  const [viewingRepair, setViewingRepair] =
    useState<Repair | null>(null)

  // =====================================================
  // LOAD REPAIRS + INVENTORY
  // =====================================================

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [repairsResponse, inventoryResponse, customersResponse] = await Promise.all([fetch(API_URL), fetch(INVENTORY_URL), fetch(CUSTOMER_URL)])

      if (
        !repairsResponse.ok ||
        !inventoryResponse.ok ||
        !customersResponse.ok
      ) {
        throw new Error(
          'Failed to load data'
        )
      }

      const repairsData =
        await repairsResponse.json()

      const inventoryData =
        await inventoryResponse.json()
      const customersData = await customersResponse.json()
      setCustomers(customersData)

      setRepairs(
        repairsData
      )

      setInventory(
        inventoryData
      )
    } catch (err) {
      console.error(err)

      setError(
        'Unable to connect to TechCare server. Make sure backend is running on port 5000.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // =====================================================
  // UPDATE FORM FIELD
  // =====================================================

  const updateField = (
    e: React.ChangeEvent<
      HTMLInputElement |
        HTMLSelectElement |
        HTMLTextAreaElement
    >
  ) => {
    const {
      name,
      value,
    } = e.target

    setForm(
      (oldForm) => ({
        ...oldForm,
        [name]: value,
      })
    )
  }

  // =====================================================
  // OPEN NEW REPAIR FORM
  // =====================================================

  const openAddForm = () => {
    setEditingRepair(null)

    setSelectedParts([])

    setAiDiagnosis(repair.aiPrediction || repair.aiDiagnosisText ? {
      success: true,
      input: { brand: repair.brand, model: repair.model, fault: repair.fault },
      diagnosis: repair.aiDiagnosisText || repair.diagnosis || "",
      prediction: repair.aiPrediction || "",
      checks: repair.aiRecommendedChecks || [],
      recommendedParts: repair.aiRecommendedParts || [],
      estimatedCost: repair.aiEstimatedCost || { min: 0, max: 0, currency: "LKR" },
      confidence: repair.aiConfidence ?? 0,
      topPredictions: repair.aiTopPredictions || [],
      modelVersion: repair.aiModelVersion || "",
      dataSource: repair.aiDataSource || "",
      message: "Saved diagnosis",
    } : null)
    setShowAIResult(false)

    setForm({
      ...emptyForm,
      date: new Date()
        .toISOString()
        .split('T')[0],
    })

    if (repair.aiPrediction || repair.aiDiagnosisText) {
      setAiDiagnosis({
        success: true,
        input: { brand: repair.brand, model: repair.model, fault: repair.fault },
        diagnosis: repair.aiDiagnosisText || repair.diagnosis || "Saved AI diagnosis",
        prediction: repair.aiPrediction || "",
        checks: repair.aiRecommendedChecks || [],
        recommendedParts: repair.aiRecommendedParts || [],
        estimatedCost: repair.aiEstimatedCost || { min: 0, max: 0, currency: "LKR" },
        confidence: repair.aiConfidence ?? 0,
        topPredictions: repair.aiTopPredictions || [],
        modelVersion: repair.aiModelVersion || "",
        dataSource: repair.aiDataSource || "",
        message: "Previously saved AI diagnosis",
      })
    }
    setShowForm(true)

    setError('')
    setSuccess('')
  }

  // =====================================================
  // OPEN EDIT FORM
  // =====================================================

  const openEditForm = (
    repair: Repair
  ) => {
    setEditingRepair(
      repair
    )

    setSelectedParts(
      repair.partsUsed || []
    )

    setAiDiagnosis(null)
    setShowAIResult(false)

    setForm({
      customerId: repair.customerId || '',
      customer:
        repair.customer,

      phone:
        repair.phone,

      brand:
        repair.brand,

      model:
        repair.model,

      serial:
        repair.serial,

      fault:
        repair.fault,

      diagnosis:
        repair.diagnosis,

      status:
        repair.status,

      cost:
        String(
          repair.cost
        ),

      date:
        repair.date,
    })

    setShowForm(true)

    setError('')
    setSuccess('')
  }

  // =====================================================
  // CLOSE FORM
  // =====================================================

  const closeForm = () => {
    setShowForm(false)

    setEditingRepair(null)

    setSelectedParts([])

    setAiDiagnosis(null)
    setShowAIResult(false)

    setForm(emptyForm)

    setError('')
  }

  // =====================================================
  // ADD PART
  // =====================================================

  const addPart = (
    inventoryId: string
  ) => {
    if (!inventoryId) {
      return
    }

    const item =
      inventory.find(
        (part) =>
          part._id ===
          inventoryId
      )

    if (!item) {
      return
    }

    const alreadyAdded =
      selectedParts.find(
        (part) =>
          part.inventoryId ===
          inventoryId
      )

    if (alreadyAdded) {
      setError(
        'This part is already added.'
      )

      return
    }

    setSelectedParts(
      (oldParts) => [
        ...oldParts,
        {
          inventoryId:
            item._id,

          partName:
            item.partName,

          quantity: 1,

          unitPrice:
            item.unitPrice,
        },
      ]
    )

    setError('')
  }

  // =====================================================
  // REMOVE PART
  // =====================================================

  const removePart = (
    inventoryId: string
  ) => {
    setSelectedParts(
      (oldParts) =>
        oldParts.filter(
          (part) =>
            part.inventoryId !==
            inventoryId
        )
    )
  }

  // =====================================================
  // CHANGE PART QUANTITY
  // =====================================================

  const changePartQuantity = (
    inventoryId: string,
    quantity: number
  ) => {
    if (
      quantity < 1
    ) {
      return
    }

    const inventoryItem =
      inventory.find(
        (item) =>
          item._id ===
          inventoryId
      )

    if (
      inventoryItem &&
      quantity >
        inventoryItem.quantity
    ) {
      setError(
        `Only ${inventoryItem.quantity} units are currently available.`
      )

      return
    }

    setSelectedParts(
      (oldParts) =>
        oldParts.map(
          (part) =>
            part.inventoryId ===
            inventoryId
              ? {
                  ...part,
                  quantity,
                }
              : part
        )
    )

    setError('')
  }

  // =====================================================
  // 🤖 AI DIAGNOSIS
  // =====================================================

  const runAIDiagnosis = async () => {
    if (!form.fault.trim()) {
      setError(
        'Please enter the customer reported fault before using AI Diagnose.'
      )
      return
    }

    try {
      setAiLoading(true)
      setError('')
      setAiDiagnosis(null)

      const response = await fetch(
        AI_DIAGNOSIS_URL,
        {
          method: 'POST',
          headers: {
            'Content-Type':
              'application/json',
          },
          body: JSON.stringify({
            brand: form.brand,
            model: form.model,
            fault: form.fault,
          }),
        }
      )

      const result =
        await response.json()

      if (!response.ok) {
        throw new Error(
          result.message ||
            'AI diagnosis failed.'
        )
      }

      // The Node backend keeps the complete Python ML response in
      // rawPrediction. Read topPredictions from either location so
      // this UI works with both the current and older backend response.
      const normalizedResult: AIDiagnosis = {
        ...result,
        topPredictions:
          Array.isArray(result.topPredictions)
            ? result.topPredictions
            : Array.isArray(
                result.rawPrediction?.topPredictions
              )
            ? result.rawPrediction.topPredictions
            : [],
      }

      setAiDiagnosis(normalizedResult)
      setShowAIResult(true)

      // Put the AI diagnosis into the
      // technician diagnosis field so it
      // can be reviewed/edited before saving.
      setForm(
        (oldForm) => ({
          ...oldForm,
          diagnosis:
            result.diagnosis,
        })
      )
    } catch (err) {
      console.error(err)

      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(
          'AI diagnosis failed.'
        )
      }
    } finally {
      setAiLoading(false)
    }
  }

  // =====================================================
  // SAVE REPAIR
  // =====================================================

  const saveRepair = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    try {
      setSaving(true)

      setError('')
      setSuccess('')

      const repairData = {
        ...(form.customerId ? { customerId: form.customerId } : {}),
        customer:
          form.customer,

        phone:
          form.phone,

        brand:
          form.brand,

        model:
          form.model,

        serial:
          form.serial,

        fault:
          form.fault,

        diagnosis:
          form.diagnosis,

        status:
          form.status,

        cost:
          Number(
            form.cost
          ) || 0,

        date:
          form.date,

        partsUsed:
          selectedParts,

        ...(aiDiagnosis
          ? {
              aiPrediction:
                aiDiagnosis.prediction ||
                '',
              aiConfidence:
                aiDiagnosis.confidence,
              aiModelVersion:
                aiDiagnosis.modelVersion ||
                'V2',
              aiDataSource:
                aiDiagnosis.dataSource ||
                'OpenRepairData',
              aiTopPredictions:
                aiDiagnosis.topPredictions ||
                [],
              aiDiagnosisText:
                aiDiagnosis.diagnosis ||
                "",
              aiRecommendedChecks:
                aiDiagnosis.checks ||
                [],
              aiRecommendedParts:
                aiDiagnosis.recommendedParts ||
                [],
              aiEstimatedCost:
                aiDiagnosis.estimatedCost ||
                null,
            }
          : {}),
      }

      // =================================================
      // EDIT EXISTING REPAIR
      // =================================================

      if (
        editingRepair
      ) {
        const response =
          await fetch(
            `${API_URL}/${editingRepair._id}`,
            {
              method: 'PUT',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify(
                  repairData
                ),
            }
          )

        if (!response.ok) {
          const result =
            await response.json()

          throw new Error(
            result.message ||
              'Failed to update repair'
          )
        }

        const updatedRepair =
          await response.json()

        setRepairs(
          (oldRepairs) =>
            oldRepairs.map(
              (repair) =>
                repair._id ===
                editingRepair._id
                  ? updatedRepair
                  : repair
            )
        )

        setSuccess(
          'Repair updated and stock adjusted successfully!'
        )
      }

      // =================================================
      // CREATE NEW REPAIR
      // =================================================

      else {
        const jobId =
          `TC-${Date.now()
            .toString()
            .slice(-8)}`

        const response =
          await fetch(
            API_URL,
            {
              method: 'POST',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify({
                  jobId,
                  ...repairData,
                }),
            }
          )

        if (!response.ok) {
          const result =
            await response.json()

          throw new Error(
            result.message ||
              'Failed to create repair'
          )
        }

        const savedRepair =
          await response.json()

        setRepairs(
          (oldRepairs) => [
            savedRepair,
            ...oldRepairs,
          ]
        )

        setSuccess(
          'Repair created and stock automatically deducted!'
        )
      }

      // Reload inventory
      await loadData()

      setTimeout(() => {
        closeForm()
        setSuccess('')
      }, 1000)

    } catch (err) {
      console.error(err)

      if (
        err instanceof Error
      ) {
        setError(
          err.message
        )
      } else {
        setError(
          'Failed to save repair'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  // =====================================================
  // DELETE REPAIR
  // =====================================================

  const deleteRepair = async (
    id: string
  ) => {
    const confirmed =
      window.confirm(
        'Delete this repair? Used parts will be returned to inventory.'
      )

    if (!confirmed) {
      return
    }

    try {
      setError('')
      setSuccess('')

      const response =
        await fetch(
          `${API_URL}/${id}`,
          {
            method: 'DELETE',
          }
        )

      if (!response.ok) {
        const result =
          await response.json()

        throw new Error(
          result.message ||
            'Failed to delete repair'
        )
      }

      setRepairs(
        (oldRepairs) =>
          oldRepairs.filter(
            (repair) =>
              repair._id !== id
          )
      )

      await loadData()

      setSuccess(
        'Repair deleted and parts returned to inventory.'
      )

      setTimeout(() => {
        setSuccess('')
      }, 3000)

    } catch (err) {
      console.error(err)

      if (
        err instanceof Error
      ) {
        setError(
          err.message
        )
      } else {
        setError(
          'Failed to delete repair'
        )
      }
    }
  }

  // =====================================================
  // UPDATE STATUS
  // =====================================================

  const updateStatus = async (
    repair: Repair,
    status: string
  ) => {
    try {
      setError('')

      const response =
        await fetch(
          `${API_URL}/${repair._id}`,
          {
            method: 'PUT',

            headers: {
              'Content-Type':
                'application/json',
            },

            body:
              JSON.stringify({
                status,
              }),
          }
        )

      if (!response.ok) {
        throw new Error(
          'Failed to update status'
        )
      }

      const updatedRepair =
        await response.json()

      setRepairs(
        (oldRepairs) =>
          oldRepairs.map(
            (oldRepair) =>
              oldRepair._id ===
              repair._id
                ? updatedRepair
                : oldRepair
          )
      )
    } catch (err) {
      console.error(err)

      setError(
        'Failed to update repair status.'
      )
    }
  }

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredRepairs =
    repairs.filter(
      (repair) =>
        `${repair.jobId} ${repair.customer} ${repair.phone} ${repair.brand} ${repair.model} ${repair.serial} ${repair.fault}`
          .toLowerCase()
          .includes(
            search.toLowerCase()
          )
    )

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="repair-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="repair-header">

        <div>
          <h1>
            Repair Management
          </h1>

          <p>
            Register, track and
            manage laptop repair
            jobs.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={
            openAddForm
          }
        >
          + New Repair
        </button>

      </div>

      {/* =================================================
          ERROR
      ================================================= */}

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

      {/* =================================================
          SUCCESS
      ================================================= */}

      {success && (
        <div
          style={{
            background:
              '#dcfce7',
            color:
              '#166534',
            padding:
              '12px 16px',
            borderRadius:
              '8px',
            marginBottom:
              '20px',
          }}
        >
          {success}
        </div>
      )}

      {viewingRepair && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "white", color: "#0f172a", borderRadius: 12, padding: 24, width: "min(760px, 95vw)", maxHeight: "85vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2>Repair Details — {viewingRepair.jobId}</h2>
              <button type="button" onClick={() => setViewingRepair(null)}>✕ Close</button>
            </div>
            <p><strong>Customer:</strong> {viewingRepair.customer} · {viewingRepair.phone}</p>
            <p><strong>Device:</strong> {viewingRepair.brand} {viewingRepair.model} · Serial: {viewingRepair.serial || "—"}</p>
            <p><strong>Reported Fault:</strong> {viewingRepair.fault}</p>
            <p><strong>Status:</strong> {viewingRepair.status} · <strong>Received:</strong> {viewingRepair.date}</p>
            <p><strong>Technician Diagnosis:</strong> {viewingRepair.diagnosis || "Not entered"}</p>
            <p><strong>Repair Cost:</strong> LKR {Number(viewingRepair.cost || 0).toLocaleString()}</p>
            <hr />
            <h3>🤖 Saved AI Diagnosis</h3>
            {viewingRepair.aiPrediction || viewingRepair.aiDiagnosisText ? <>
              <p><strong>Predicted Fault:</strong> {viewingRepair.aiPrediction || "—"}</p>
              <p><strong>Confidence:</strong> {viewingRepair.aiConfidence == null ? "—" : (viewingRepair.aiConfidence > 1 ? viewingRepair.aiConfidence.toFixed(2) + "%" : (viewingRepair.aiConfidence * 100).toFixed(2) + "%")}</p>
              <p><strong>AI Diagnosis:</strong> {viewingRepair.aiDiagnosisText || "—"}</p>
              <p><strong>Model:</strong> {viewingRepair.aiModelVersion || "V2"} · {viewingRepair.aiDataSource || "OpenRepairData"}</p>
              {viewingRepair.aiRecommendedChecks?.length ? <><strong>Recommended Checks</strong><ul>{viewingRepair.aiRecommendedChecks.map((x,i)=><li key={i}>{x}</li>)}</ul></> : null}
              {viewingRepair.aiRecommendedParts?.length ? <><strong>Recommended Parts</strong><ul>{viewingRepair.aiRecommendedParts.map((x,i)=><li key={i}>{x}</li>)}</ul></> : null}
              {viewingRepair.aiEstimatedCost ? <p><strong>AI Estimated Cost:</strong> LKR {Number(viewingRepair.aiEstimatedCost.min || 0).toLocaleString()} – {Number(viewingRepair.aiEstimatedCost.max || 0).toLocaleString()}</p> : null}
              {viewingRepair.aiTopPredictions?.length ? <><strong>Top predictions</strong><ul>{viewingRepair.aiTopPredictions.map((x,i)=><li key={i}>{x.category}: {(x.confidence > 1 ? x.confidence : x.confidence * 100).toFixed(2)}%</li>)}</ul></> : null}
            </> : <p>No AI diagnosis saved for this repair yet. Open Edit and run AI Diagnose, then save.</p>}
          </div>
        </div>
      )}

      {/* =================================================
          ADD / EDIT FORM
      ================================================= */}

      {showForm && (
        <form
          className="repair-form"
          onSubmit={
            saveRepair
          }
        >

          <div
            style={{
              display:
                'flex',
              justifyContent:
                'space-between',
              alignItems:
                'center',
              marginBottom:
                '20px',
            }}
          >

            <h2>
              {editingRepair
                ? 'Edit Repair Job'
                : 'Register New Repair'}
            </h2>

            <button
              type="button"
              onClick={
                closeForm
              }
              style={{
                border:
                  'none',
                background:
                  '#f1f5f9',
                padding:
                  '8px 14px',
                borderRadius:
                  '6px',
                cursor:
                  'pointer',
              }}
            >
              ✕ Close
            </button>

          </div>

          <div className="form-grid">

            {/* CUSTOMER */}

            <label>
              Registered Customer
              <select
                value={form.customerId}
                onChange={(e) => {
                  const selected = customers.find((c) => c._id === e.target.value)
                  setForm((old) => ({ ...old, customerId: selected?._id || '', customer: selected?.name || old.customer, phone: selected?.phone || old.phone }))
                }}
              >
                <option value="">Manual entry / unregistered customer</option>
                {customers.map((customer) => <option key={customer._id} value={customer._id}>{customer.customerId} — {customer.name} ({customer.phone})</option>)}
              </select>
            </label>

            <label>
              Customer Name *

              <input
                name="customer"
                value={
                  form.customer
                }
                onChange={
                  updateField
                }
                required
                placeholder="Enter customer name"
              />
            </label>

            {/* PHONE */}

            <label>
              Phone Number *

              <input
                name="phone"
                value={
                  form.phone
                }
                onChange={
                  updateField
                }
                required
                placeholder="07XXXXXXXX"
              />
            </label>

            {/* BRAND */}

            <label>
              Laptop Brand *

              <input
                name="brand"
                value={
                  form.brand
                }
                onChange={
                  updateField
                }
                required
                placeholder="HP, Dell, Lenovo..."
              />
            </label>

            {/* MODEL */}

            <label>
              Laptop Model *

              <input
                name="model"
                value={
                  form.model
                }
                onChange={
                  updateField
                }
                required
                placeholder="Enter laptop model"
              />
            </label>

            {/* SERIAL */}

            <label>
              Serial Number

              <input
                name="serial"
                value={
                  form.serial
                }
                onChange={
                  updateField
                }
                placeholder="Serial number"
              />
            </label>

            {/* COST */}

            <label>
              Estimated Cost
              (LKR)

              <input
                name="cost"
                type="number"
                min="0"
                value={
                  form.cost
                }
                onChange={
                  updateField
                }
                placeholder="0"
              />
            </label>

            {/* DATE */}

            <label>
              Received Date *

              <input
                name="date"
                type="date"
                value={
                  form.date
                }
                onChange={
                  updateField
                }
                required
              />
            </label>

            {/* STATUS */}

            <label>
              Repair Status

              <select
                name="status"
                value={
                  form.status
                }
                onChange={
                  updateField
                }
              >
                {statusOptions.map(
                  (
                    status
                  ) => (
                    <option
                      key={
                        status
                      }
                      value={
                        status
                      }
                    >
                      {
                        status
                      }
                    </option>
                  )
                )}
              </select>
            </label>

            {/* FAULT */}

            <label className="full-width">
              Customer Reported
              Fault *

              <textarea
                name="fault"
                value={
                  form.fault
                }
                onChange={
                  updateField
                }
                required
                placeholder="Describe the laptop problem..."
                rows={3}
              />
            </label>

            {/* 🤖 AI DIAGNOSE */}

            <div
              className="full-width"
              style={{
                marginTop: '4px',
                padding: '16px',
                background: '#eef2ff',
                border: '1px solid #c7d2fe',
                borderRadius: '10px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '15px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong
                    style={{
                      display: 'block',
                      fontSize: '16px',
                      color: '#312e81',
                    }}
                  >
                    🤖 AI Diagnostic Assistant
                  </strong>

                  <small
                    style={{
                      color: '#475569',
                    }}
                  >
                    Analyze the reported fault and get
                    a likely diagnosis, checks, parts
                    and estimated cost.
                  </small>
                </div>

                <button
                  type="button"
                  onClick={runAIDiagnosis}
                  disabled={
                    aiLoading ||
                    !form.fault.trim()
                  }
                  style={{
                    border: 'none',
                    background:
                      aiLoading ||
                      !form.fault.trim()
                        ? '#94a3b8'
                        : '#4f46e5',
                    color: 'white',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    cursor:
                      aiLoading ||
                      !form.fault.trim()
                        ? 'not-allowed'
                        : 'pointer',
                    fontWeight: '700',
                  }}
                >
                  {aiLoading
                    ? '🤖 Analyzing...'
                    : '🤖 AI Diagnose'}
                </button>
              </div>

              {!form.fault.trim() && (
                <small
                  style={{
                    display: 'block',
                    marginTop: '8px',
                    color: '#64748b',
                  }}
                >
                  Enter the customer reported fault
                  first.
                </small>
              )}
            </div>

            {/* AI RESULT */}

            {showAIResult &&
              aiDiagnosis && (
                <div
                  className="full-width"
                  style={{
                    marginTop: '10px',
                    padding: '20px',
                    background: 'white',
                    border: '1px solid #c7d2fe',
                    borderRadius: '10px',
                    boxShadow:
                      '0 4px 12px rgba(15, 23, 42, 0.06)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      marginBottom: '15px',
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          margin: 0,
                          color: '#312e81',
                        }}
                      >
                        🧠 AI Diagnostic Result
                      </h3>

                      <small
                        style={{
                          color: '#64748b',
                        }}
                      >
                        Review the result before saving
                        the repair.
                      </small>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setShowAIResult(false)
                      }
                      style={{
                        border: 'none',
                        background: '#f1f5f9',
                        padding: '7px 10px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
                  </div>

                  <div
                    style={{
                      padding: '14px',
                      background: '#eef2ff',
                      borderRadius: '8px',
                      marginBottom: '15px',
                    }}
                  >
                    <strong>
                      Likely Problem
                    </strong>

                    <div
                      style={{
                        marginTop: '5px',
                        fontSize: '17px',
                        fontWeight: '700',
                        color: '#312e81',
                      }}
                    >
                      {aiDiagnosis.diagnosis}
                    </div>
                  </div>

                  {/* ML PREDICTION */}

                  <div
                    style={{
                      marginBottom: '15px',
                      padding: '14px',
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                    }}
                  >
                    <strong>🤖 ML Prediction</strong>
                    <div
                      style={{
                        marginTop: '5px',
                        fontSize: '17px',
                        fontWeight: '800',
                        color: '#1e293b',
                      }}
                    >
                      {aiDiagnosis.prediction || 'Not available'}
                    </div>
                    <small
                      style={{
                        display: 'block',
                        marginTop: '5px',
                        color: '#64748b',
                      }}
                    >
                      {aiDiagnosis.mlModel || 'TF-IDF + Logistic Regression'} · {aiDiagnosis.dataSource || 'OpenRepairData'}
                    </small>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: '15px',
                    }}
                  >
                    {/* CONFIDENCE */}

                    <div
                      style={{
                        padding: '14px',
                        background: '#f8fafc',
                        borderRadius: '8px',
                      }}
                    >
                      <strong>
                        🎯 Confidence
                      </strong>

                      <div
                        style={{
                          marginTop: '8px',
                          fontSize: '24px',
                          fontWeight: '800',
                        }}
                      >
                        {(Number(aiDiagnosis.confidence) * 100).toFixed(2)}%
                      </div>

                      <div
                        style={{
                          height: '8px',
                          background: '#e2e8f0',
                          borderRadius: '20px',
                          marginTop: '7px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${Math.min(
                              Number(aiDiagnosis.confidence) * 100,
                              100
                            )}%`,
                            background: '#4f46e5',
                          }}
                        />
                      </div>
                    </div>

                    {/* ESTIMATED COST */}

                    <div
                      style={{
                        padding: '14px',
                        background: '#f8fafc',
                        borderRadius: '8px',
                      }}
                    >
                      <strong>
                        💰 Estimated Cost
                      </strong>

                      <div
                        style={{
                          marginTop: '8px',
                          fontSize: '20px',
                          fontWeight: '800',
                        }}
                      >
                        LKR{' '}
                        {aiDiagnosis.estimatedCost.min.toLocaleString()}
                        {' – '}
                        {aiDiagnosis.estimatedCost.max.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* TOP ML PREDICTIONS */}

                  {aiDiagnosis.topPredictions.length > 0 && (
                    <div
                      style={{
                        marginTop: '15px',
                        padding: '14px',
                        background: '#f8fafc',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      <strong>
                        🤖 Top ML Predictions
                      </strong>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns:
                            'repeat(auto-fit, minmax(180px, 1fr))',
                          gap: '10px',
                          marginTop: '10px',
                        }}
                      >
                        {aiDiagnosis.topPredictions.map(
                          (item, index) => (
                            <div
                              key={`${item.category}-${index}`}
                              style={{
                                padding: '12px',
                                background: 'white',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                              }}
                            >
                              <div
                                style={{
                                  fontWeight: '700',
                                  color: '#1e293b',
                                  marginBottom: '6px',
                                }}
                              >
                                {index + 1}. {item.category}
                              </div>

                              <div
                                style={{
                                  fontSize: '13px',
                                  color: '#64748b',
                                }}
                              >
                                {(Number(item.confidence) * 100).toFixed(2)}%
                              </div>

                              <div
                                style={{
                                  height: '6px',
                                  background: '#e2e8f0',
                                  borderRadius: '10px',
                                  marginTop: '7px',
                                  overflow: 'hidden',
                                }}
                              >
                                <div
                                  style={{
                                    height: '100%',
                                    width: `${Math.min(
                                      (Number(item.confidence) || 0) * 100,
                                      100
                                    )}%`,
                                    background: '#6366f1',
                                  }}
                                />
                              </div>
                            </div>
                          )
                        )}
                      </div>

                      <small
                        style={{
                          display: 'block',
                          marginTop: '10px',
                          color: '#64748b',
                        }}
                      >
                        Model: V2 · TF-IDF + Logistic Regression · OpenRepairData
                      </small>
                    </div>
                  )}

                  {/* CHECKS */}

                  <div
                    style={{
                      marginTop: '15px',
                    }}
                  >
                    <strong>
                      🔍 Recommended Checks
                    </strong>

                    <ul
                      style={{
                        marginTop: '8px',
                        paddingLeft: '22px',
                        lineHeight: '1.8',
                      }}
                    >
                      {aiDiagnosis.checks.map(
                        (check, index) => (
                          <li key={index}>
                            {check}
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  {/* PARTS */}

                  <div
                    style={{
                      marginTop: '15px',
                    }}
                  >
                    <strong>
                      📦 Recommended Parts
                    </strong>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginTop: '10px',
                      }}
                    >
                      {aiDiagnosis.recommendedParts.map(
                        (part, index) => (
                          <span
                            key={index}
                            style={{
                              padding:
                                '7px 10px',
                              background:
                                '#f1f5f9',
                              border:
                                '1px solid #cbd5e1',
                              borderRadius:
                                '20px',
                              fontSize:
                                '13px',
                            }}
                          >
                            🔧 {part}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: '15px',
                      padding: '10px 12px',
                      background: '#fffbeb',
                      color: '#92400e',
                      borderRadius: '7px',
                      fontSize: '13px',
                    }}
                  >
                    ⚠️ AI output is a diagnostic
                    suggestion. A technician should
                    verify the fault before replacing
                    parts.
                  </div>
                </div>
              )}

            {/* SAVED AI DIAGNOSIS */}
            {editingRepair && aiDiagnosis && (
              <div className="full-width" style={{ marginTop: 16, padding: 18, border: "1px solid #c7d2fe", borderRadius: 10, background: "#eef2ff" }}>
                <h3 style={{ marginTop: 0 }}>🤖 Saved AI Diagnosis</h3>
                <p><strong>Prediction:</strong> {aiDiagnosis.prediction || "Not recorded"}</p>
                <p><strong>Confidence:</strong> {aiDiagnosis.confidence > 1 ? aiDiagnosis.confidence.toFixed(2) + "%" : (aiDiagnosis.confidence * 100).toFixed(2) + "%"}</p>
                <p><strong>Diagnosis:</strong> {aiDiagnosis.diagnosis}</p>
                <p><strong>Model:</strong> {aiDiagnosis.modelVersion || "V2"} · {aiDiagnosis.dataSource || "OpenRepairData"}</p>
                {aiDiagnosis.checks.length > 0 && <><strong>Recommended Checks</strong><ul>{aiDiagnosis.checks.map((check, i) => <li key={i}>{check}</li>)}</ul></>}
                {aiDiagnosis.recommendedParts.length > 0 && <><strong>Recommended Parts</strong><ul>{aiDiagnosis.recommendedParts.map((part, i) => <li key={i}>{part}</li>)}</ul></>}
                {aiDiagnosis.estimatedCost && <p><strong>AI Estimated Cost:</strong> LKR {aiDiagnosis.estimatedCost.min.toLocaleString()} – {aiDiagnosis.estimatedCost.max.toLocaleString()}</p>}
              </div>
            )}

            {/* DIAGNOSIS */}

            <label className="full-width">
              Technician Diagnosis

              <textarea
                name="diagnosis"
                value={
                  form.diagnosis
                }
                onChange={
                  updateField
                }
                placeholder="Enter diagnosis and repair notes..."
                rows={3}
              />
            </label>

          </div>

          {/* =================================================
              PARTS USED
          ================================================= */}

          <div
            style={{
              marginTop:
                '25px',
              padding:
                '20px',
              background:
                '#f8fafc',
              borderRadius:
                '10px',
              border:
                '1px solid #e2e8f0',
            }}
          >

            <h3>
              🔧 Parts Used
            </h3>

            <p
              style={{
                color:
                  '#64748b',
                marginBottom:
                  '15px',
              }}
            >
              Select the parts used
              for this repair. Stock
              will automatically be
              deducted when you save
              the repair.
            </p>

            {/* SELECT PART */}

            <select
              defaultValue=""
              onChange={(e) => {
                addPart(
                  e.target.value
                )

                e.target.value =
                  ''
              }}
              style={{
                padding:
                  '10px',
                width:
                  '100%',
                maxWidth:
                  '600px',
                border:
                  '1px solid #cbd5e1',
                borderRadius:
                  '6px',
                background:
                  'white',
              }}
            >

              <option
                value=""
              >
                + Select Part
              </option>

              {inventory
                .filter(
                  (item) =>
                    item.quantity >
                    0
                )
                .map(
                  (item) => (
                    <option
                      key={
                        item._id
                      }
                      value={
                        item._id
                      }
                    >
                      {
                        item.partName
                      }{' '}
                      — Stock:{' '}
                      {
                        item.quantity
                      }
                    </option>
                  )
                )}

            </select>

            {/* SELECTED PARTS */}

            {selectedParts.length >
              0 && (
              <div
                style={{
                  marginTop:
                    '15px',
                }}
              >

                <h4>
                  Selected Parts
                </h4>

                {selectedParts.map(
                  (part) => {

                    const item =
                      inventory.find(
                        (
                          inventoryItem
                        ) =>
                          inventoryItem._id ===
                          part.inventoryId
                      )

                    return (
                      <div
                        key={
                          part.inventoryId
                        }
                        style={{
                          display:
                            'flex',
                          alignItems:
                            'center',
                          justifyContent:
                            'space-between',
                          gap:
                            '12px',
                          padding:
                            '12px',
                          background:
                            'white',
                          border:
                            '1px solid #e2e8f0',
                          borderRadius:
                            '8px',
                          marginBottom:
                            '8px',
                        }}
                      >

                        <div
                          style={{
                            flex: 1,
                          }}
                        >

                          <strong>
                            {
                              part.partName
                            }
                          </strong>

                          <br />

                          <small
                            style={{
                              color:
                                '#64748b',
                            }}
                          >
                            Available
                            stock:{' '}
                            {
                              item?.quantity ??
                              0
                            }
                          </small>

                        </div>

                        <input
                          type="number"
                          min="1"
                          max={
                            item?.quantity ??
                            1
                          }
                          value={
                            part.quantity
                          }
                          onChange={(
                            e
                          ) =>
                            changePartQuantity(
                              part.inventoryId,
                              Number(
                                e
                                  .target
                                  .value
                              )
                            )
                          }
                          style={{
                            width:
                              '80px',
                            padding:
                              '8px',
                            border:
                              '1px solid #cbd5e1',
                            borderRadius:
                              '6px',
                          }}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            removePart(
                              part.inventoryId
                            )
                          }
                          style={{
                            border:
                              'none',
                            background:
                              '#fee2e2',
                            color:
                              '#b91c1c',
                            padding:
                              '8px 12px',
                            borderRadius:
                              '6px',
                            cursor:
                              'pointer',
                          }}
                        >
                          Remove
                        </button>

                      </div>
                    )
                  }
                )}

              </div>
            )}

            {selectedParts.length ===
              0 && (
              <div
                style={{
                  marginTop:
                    '15px',
                  padding:
                    '15px',
                  background:
                    'white',
                  border:
                    '1px dashed #cbd5e1',
                  borderRadius:
                    '8px',
                  color:
                    '#64748b',
                }}
              >
                No parts selected for
                this repair.
              </div>
            )}

          </div>

          {/* =================================================
              SAVE BUTTONS
          ================================================= */}

          <div
            style={{
              display:
                'flex',
              gap:
                '10px',
              marginTop:
                '20px',
            }}
          >

            <button
              className="primary-btn"
              type="submit"
              disabled={
                saving
              }
            >
              {saving
                ? 'Saving...'
                : editingRepair
                ? '💾 Save Changes'
                : '💾 Save Repair Job'}
            </button>

            <button
              type="button"
              onClick={
                closeForm
              }
              style={{
                padding:
                  '10px 20px',
                border:
                  '1px solid #d1d5db',
                background:
                  'white',
                borderRadius:
                  '8px',
                cursor:
                  'pointer',
              }}
            >
              Cancel
            </button>

          </div>

        </form>
      )}

      {/* =================================================
          SEARCH
      ================================================= */}

      <div className="repair-toolbar">

        <input
          value={
            search
          }
          onChange={(e) =>
            setSearch(
              e.target.value
            )
          }
          placeholder="Search job ID, customer or laptop..."
        />

        <span>
          {
            filteredRepairs.length
          }{' '}
          repair jobs
        </span>

      </div>

      {/* =================================================
          REPAIR TABLE
      ================================================= */}

      <div className="panel repair-table">

        {loading ? (
          <div
            style={{
              padding:
                '30px',
              textAlign:
                'center',
            }}
          >
            Loading repair jobs...
          </div>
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
                  Reported Fault
                </th>

                <th>
                  Parts Used
                </th>

                <th>
                  Cost (LKR)
                </th>

                <th>
                  Status
                </th>

                <th>
                  Action
                </th>

              </tr>

            </thead>

            <tbody>

              {filteredRepairs.map(
                (repair) => (
                  <tr
                    key={
                      repair._id
                    }
                  >

                    {/* JOB ID */}

                    <td>
                      <strong>
                        {
                          repair.jobId
                        }
                      </strong>
                    </td>

                    {/* CUSTOMER */}

                    <td>

                      <strong>
                        {
                          repair.customer
                        }
                      </strong>

                      <br />

                      <small>
                        {
                          repair.phone
                        }
                      </small>

                    </td>

                    {/* LAPTOP */}

                    <td>

                      {
                        repair.brand
                      }{' '}
                      {
                        repair.model
                      }

                      <br />

                      <small>
                        {
                          repair.serial ||
                          'No serial'
                        }
                      </small>

                    </td>

                    {/* FAULT */}

                    <td>
                      {
                        repair.fault
                      }
                    </td>

                    {/* PARTS */}

                    <td>

                      {repair.partsUsed &&
                      repair.partsUsed.length >
                        0 ? (

                        <div>

                          {repair.partsUsed.map(
                            (
                              part
                            ) => (
                              <div
                                key={
                                  part.inventoryId
                                }
                                style={{
                                  marginBottom:
                                    '4px',
                                }}
                              >
                                🔧{' '}
                                {
                                  part.partName
                                }{' '}
                                ×{' '}
                                {
                                  part.quantity
                                }
                              </div>
                            )
                          )}

                        </div>

                      ) : (

                        <small
                          style={{
                            color:
                              '#94a3b8',
                          }}
                        >
                          No parts
                        </small>

                      )}

                    </td>

                    {/* COST */}

                    <td>
                      {repair.cost.toLocaleString()}
                    </td>

                    {/* STATUS */}

                    <td>

                      <select
                        className="status-select"
                        value={
                          repair.status
                        }
                        onChange={(
                          e
                        ) =>
                          updateStatus(
                            repair,
                            e
                              .target
                              .value
                          )
                        }
                      >

                        {statusOptions.map(
                          (
                            status
                          ) => (
                            <option
                              key={
                                status
                              }
                              value={
                                status
                              }
                            >
                              {
                                status
                              }
                            </option>
                          )
                        )}

                      </select>

                    </td>

                    {/* ACTIONS */}

                    <td>

                      <div
                        style={{
                          display:
                            'flex',
                          gap:
                            '8px',
                          flexWrap:
                            'wrap',
                        }}
                      >

                        <button
                          type="button"
                          onClick={() => setViewingRepair(repair)}
                          style={{ border: "none", background: "#dcfce7", color: "#166534", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "600" }}
                        >
                          👁 View
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openEditForm(
                              repair
                            )
                          }
                          style={{
                            border:
                              'none',
                            background:
                              '#e0f2fe',
                            color:
                              '#0369a1',
                            padding:
                              '8px 12px',
                            borderRadius:
                              '6px',
                            cursor:
                              'pointer',
                            fontWeight:
                              '600',
                          }}
                        >
                          ✏️ Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteRepair(
                              repair._id
                            )
                          }
                          style={{
                            border:
                              'none',
                            background:
                              '#fee2e2',
                            color:
                              '#b91c1c',
                            padding:
                              '8px 12px',
                            borderRadius:
                              '6px',
                            cursor:
                              'pointer',
                            fontWeight:
                              '600',
                          }}
                        >
                          🗑️ Delete
                        </button>

                      </div>

                    </td>

                  </tr>
                )
              )}

              {filteredRepairs.length ===
                0 && (
                <tr>

                  <td
                    colSpan={8}
                    style={{
                      textAlign:
                        'center',
                      padding:
                        '30px',
                    }}
                  >
                    No repair jobs
                    found.
                  </td>

                </tr>
              )}

            </tbody>

          </table>
        )}

      </div>

    </div>
  )
}

export default RepairManagement