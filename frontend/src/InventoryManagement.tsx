import { useEffect, useState } from 'react'

type InventoryItem = {
  _id: string
  partName: string
  category: string
  brand: string
  partNumber: string
  quantity: number
  reorderLevel: number
  unitPrice: number
  supplier: string
  location: string
}

type InventoryForm = {
  partName: string
  category: string
  brand: string
  partNumber: string
  quantity: string
  reorderLevel: string
  unitPrice: string
  supplier: string
  location: string
}

type StockHistory = {
  _id: string
  inventoryId: string
  partName: string
  type: 'STOCK IN' | 'STOCK OUT'
  quantity: number
  previousStock: number
  newStock: number
  performedBy: string
  note: string
  createdAt: string
}

const API_URL =
  'http://localhost:5000/api/inventory'

const categories = [
  'SSD',
  'RAM',
  'Battery',
  'Keyboard',
  'Display',
  'Charger',
  'Motherboard',
  'Cooling',
  'Cable',
  'Other',
]

const emptyForm: InventoryForm = {
  partName: '',
  category: 'SSD',
  brand: '',
  partNumber: '',
  quantity: '',
  reorderLevel: '5',
  unitPrice: '',
  supplier: '',
  location: '',
}

function InventoryManagement() {
  const [items, setItems] =
    useState<InventoryItem[]>([])

  const [showForm, setShowForm] =
    useState(false)

  const [editingItem, setEditingItem] =
    useState<InventoryItem | null>(null)

  const [stockItem, setStockItem] =
    useState<InventoryItem | null>(null)

  const [historyItem, setHistoryItem] =
    useState<InventoryItem | null>(null)

  const [history, setHistory] =
    useState<StockHistory[]>([])

  const [stockType, setStockType] =
    useState<'STOCK IN' | 'STOCK OUT'>(
      'STOCK IN'
    )

  const [stockQuantity, setStockQuantity] =
    useState('')

  const [performedBy, setPerformedBy] =
    useState('Admin')

  const [stockNote, setStockNote] =
    useState('')

  const [search, setSearch] =
    useState('')

  const [loading, setLoading] =
    useState(true)

  const [saving, setSaving] =
    useState(false)

  const [stockSaving, setStockSaving] =
    useState(false)

  const [historyLoading, setHistoryLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [success, setSuccess] =
    useState('')

  const [form, setForm] =
    useState<InventoryForm>(
      emptyForm
    )

  // =====================================================
  // LOAD INVENTORY
  // =====================================================

  const loadInventory = async () => {
    try {
      setLoading(true)
      setError('')

      const response =
        await fetch(API_URL)

      if (!response.ok) {
        throw new Error(
          'Failed to load inventory'
        )
      }

      const data =
        await response.json()

      setItems(data)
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
    loadInventory()
  }, [])

  // =====================================================
  // FORM FIELD
  // =====================================================

  const updateField = (
    e: React.ChangeEvent<
      HTMLInputElement |
        HTMLSelectElement
    >
  ) => {
    const {
      name,
      value,
    } = e.target

    setForm((oldForm) => ({
      ...oldForm,
      [name]: value,
    }))
  }

  // =====================================================
  // ADD FORM
  // =====================================================

  const openAddForm = () => {
    setEditingItem(null)
    setForm(emptyForm)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  // =====================================================
  // EDIT FORM
  // =====================================================

  const openEditForm = (
    item: InventoryItem
  ) => {
    setEditingItem(item)

    setForm({
      partName:
        item.partName,

      category:
        item.category,

      brand:
        item.brand,

      partNumber:
        item.partNumber,

      quantity:
        String(item.quantity),

      reorderLevel:
        String(
          item.reorderLevel
        ),

      unitPrice:
        String(
          item.unitPrice
        ),

      supplier:
        item.supplier,

      location:
        item.location,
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
    setEditingItem(null)
    setForm(emptyForm)
  }

  // =====================================================
  // SAVE INVENTORY
  // =====================================================

  const saveItem = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const itemData = {
        partName:
          form.partName,

        category:
          form.category,

        brand:
          form.brand,

        partNumber:
          form.partNumber,

        quantity:
          Number(
            form.quantity
          ) || 0,

        reorderLevel:
          Number(
            form.reorderLevel
          ) || 0,

        unitPrice:
          Number(
            form.unitPrice
          ) || 0,

        supplier:
          form.supplier,

        location:
          form.location,
      }

      if (editingItem) {
        const response =
          await fetch(
            `${API_URL}/${editingItem._id}`,
            {
              method: 'PUT',
              headers: {
                'Content-Type':
                  'application/json',
              },
              body:
                JSON.stringify(
                  itemData
                ),
            }
          )

        if (!response.ok) {
          const result =
            await response.json()

          throw new Error(
            result.message ||
              'Failed to update inventory'
          )
        }

        const updatedItem =
          await response.json()

        setItems(
          (oldItems) =>
            oldItems.map(
              (item) =>
                item._id ===
                editingItem._id
                  ? updatedItem
                  : item
            )
        )

        setSuccess(
          'Inventory updated successfully!'
        )
      } else {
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
                JSON.stringify(
                  itemData
                ),
            }
          )

        if (!response.ok) {
          const result =
            await response.json()

          throw new Error(
            result.message ||
              'Failed to add inventory'
          )
        }

        const savedItem =
          await response.json()

        setItems(
          (oldItems) => [
            savedItem,
            ...oldItems,
          ]
        )

        setSuccess(
          'Inventory item added successfully!'
        )
      }

      setTimeout(() => {
        closeForm()
        setSuccess('')
      }, 700)
    } catch (err) {
      console.error(err)

      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(
          'Failed to save inventory'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  // =====================================================
  // OPEN STOCK MODAL
  // =====================================================

  const openStockModal = (
    item: InventoryItem,
    type: 'STOCK IN' | 'STOCK OUT'
  ) => {
    setStockItem(item)
    setStockType(type)
    setStockQuantity('')
    setPerformedBy('Admin')
    setStockNote('')
    setError('')
    setSuccess('')
  }

  // =====================================================
  // CLOSE STOCK MODAL
  // =====================================================

  const closeStockModal = () => {
    setStockItem(null)
    setStockQuantity('')
    setStockNote('')
  }

  // =====================================================
  // SAVE STOCK TRANSACTION
  // =====================================================

  const saveStockTransaction =
    async () => {
      if (!stockItem) {
        return
      }

      const quantity =
        Number(stockQuantity)

      if (
        !quantity ||
        quantity <= 0
      ) {
        setError(
          'Enter a valid quantity.'
        )
        return
      }

      if (
        stockType ===
          'STOCK OUT' &&
        quantity >
          stockItem.quantity
      ) {
        setError(
          `Only ${stockItem.quantity} units are available.`
        )
        return
      }

      try {
        setStockSaving(true)
        setError('')

        const response =
          await fetch(
            `${API_URL}/${stockItem._id}/stock`,
            {
              method: 'POST',
              headers: {
                'Content-Type':
                  'application/json',
              },
              body:
                JSON.stringify({
                  type:
                    stockType,

                  quantity:
                    quantity,

                  performedBy:
                    performedBy ||
                    'Admin',

                  note:
                    stockNote,
                }),
            }
          )

        if (!response.ok) {
          const result =
            await response.json()

          throw new Error(
            result.message ||
              'Failed to update stock'
          )
        }

        const result =
          await response.json()

        const updatedItem =
          result.item

        setItems(
          (oldItems) =>
            oldItems.map(
              (item) =>
                item._id ===
                updatedItem._id
                  ? updatedItem
                  : item
            )
        )

        setSuccess(
          `${stockType} completed successfully. Stock is now ${updatedItem.quantity}.`
        )

        closeStockModal()

        setTimeout(() => {
          setSuccess('')
        }, 3000)
      } catch (err) {
        console.error(err)

        if (err instanceof Error) {
          setError(err.message)
        } else {
          setError(
            'Failed to update stock.'
          )
        }
      } finally {
        setStockSaving(false)
      }
    }

  // =====================================================
  // LOAD HISTORY
  // =====================================================

  const openHistory = async (
    item: InventoryItem
  ) => {
    try {
      setHistoryItem(item)
      setHistory([])
      setHistoryLoading(true)
      setError('')

      const response =
        await fetch(
          `${API_URL}/${item._id}/history`
        )

      if (!response.ok) {
        throw new Error(
          'Failed to load stock history'
        )
      }

      const data =
        await response.json()

      setHistory(data)
    } catch (err) {
      console.error(err)

      setError(
        'Failed to load stock history.'
      )
    } finally {
      setHistoryLoading(false)
    }
  }

  // =====================================================
  // DELETE
  // =====================================================

  const deleteItem = async (
    id: string
  ) => {
    const confirmed =
      window.confirm(
        'Are you sure you want to delete this inventory item?'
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
            'Failed to delete inventory item'
        )
      }

      setItems(
        (oldItems) =>
          oldItems.filter(
            (item) =>
              item._id !== id
          )
      )

      setSuccess(
        'Inventory item deleted successfully!'
      )

      setTimeout(() => {
        setSuccess('')
      }, 2000)
    } catch (err) {
      console.error(err)

      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(
          'Failed to delete inventory item'
        )
      }
    }
  }

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredItems =
    items.filter((item) =>
      `${item.partName} ${item.category} ${item.brand} ${item.partNumber} ${item.supplier}`
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )
    )

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalItems =
    items.length

  const lowStockItems =
    items.filter(
      (item) =>
        item.quantity <=
        item.reorderLevel
    ).length

  const totalUnits =
    items.reduce(
      (total, item) =>
        total +
        item.quantity,
      0
    )

  const inventoryValue =
    items.reduce(
      (total, item) =>
        total +
        item.quantity *
          item.unitPrice,
      0
    )

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="repair-page">

      {/* HEADER */}
      <div className="repair-header">
        <div>
          <h1>
            Inventory Management
          </h1>

          <p>
            Manage parts, stock
            movements and
            inventory history.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={
            openAddForm
          }
        >
          + Add Part
        </button>
      </div>

      {/* ERROR */}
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

      {/* SUCCESS */}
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

      {/* STATISTICS */}
      <section className="stats">

        <div className="card">
          <p>
            Total Parts
          </p>

          <h2>
            {totalItems}
          </h2>

          <span>
            Registered parts
          </span>
        </div>

        <div className="card">
          <p>
            Total Units
          </p>

          <h2>
            {totalUnits}
          </h2>

          <span>
            Current stock
          </span>
        </div>

        <div className="card">
          <p>
            Low Stock
          </p>

          <h2>
            {lowStockItems}
          </h2>

          <span>
            Need attention
          </span>
        </div>

        <div className="card">
          <p>
            Inventory Value
          </p>

          <h2>
            LKR{' '}
            {inventoryValue.toLocaleString()}
          </h2>

          <span>
            Current stock value
          </span>
        </div>

      </section>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <form
          className="repair-form"
          onSubmit={
            saveItem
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
              {editingItem
                ? 'Edit Inventory Part'
                : 'Add Inventory Part'}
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

            <label>
              Part Name *

              <input
                name="partName"
                value={
                  form.partName
                }
                onChange={
                  updateField
                }
                required
              />
            </label>

            <label>
              Category *

              <select
                name="category"
                value={
                  form.category
                }
                onChange={
                  updateField
                }
              >
                {categories.map(
                  (
                    category
                  ) => (
                    <option
                      key={
                        category
                      }
                      value={
                        category
                      }
                    >
                      {
                        category
                      }
                    </option>
                  )
                )}
              </select>
            </label>

            <label>
              Brand

              <input
                name="brand"
                value={
                  form.brand
                }
                onChange={
                  updateField
                }
              />
            </label>

            <label>
              Part Number

              <input
                name="partNumber"
                value={
                  form.partNumber
                }
                onChange={
                  updateField
                }
              />
            </label>

            <label>
              Stock Quantity *

              <input
                name="quantity"
                type="number"
                min="0"
                value={
                  form.quantity
                }
                onChange={
                  updateField
                }
                required
              />
            </label>

            <label>
              Reorder Level *

              <input
                name="reorderLevel"
                type="number"
                min="0"
                value={
                  form.reorderLevel
                }
                onChange={
                  updateField
                }
                required
              />
            </label>

            <label>
              Unit Price (LKR) *

              <input
                name="unitPrice"
                type="number"
                min="0"
                value={
                  form.unitPrice
                }
                onChange={
                  updateField
                }
                required
              />
            </label>

            <label>
              Supplier

              <input
                name="supplier"
                value={
                  form.supplier
                }
                onChange={
                  updateField
                }
              />
            </label>

            <label>
              Storage Location

              <input
                name="location"
                value={
                  form.location
                }
                onChange={
                  updateField
                }
              />
            </label>

          </div>

          <div
            style={{
              display:
                'flex',
              gap: '10px',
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
                : editingItem
                ? '💾 Save Changes'
                : '💾 Save Part'}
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

      {/* SEARCH */}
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
          placeholder="Search parts, brand, supplier..."
        />

        <span>
          {
            filteredItems.length
          }{' '}
          items
        </span>

      </div>

      {/* TABLE */}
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
            Loading inventory...
          </div>
        ) : (
          <table>

            <thead>
              <tr>
                <th>
                  Part
                </th>

                <th>
                  Category
                </th>

                <th>
                  Part Number
                </th>

                <th>
                  Stock
                </th>

                <th>
                  Unit Price
                </th>

                <th>
                  Status
                </th>

                <th>
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>

              {filteredItems.map(
                (item) => {

                  const isLowStock =
                    item.quantity <=
                    item.reorderLevel

                  return (
                    <tr
                      key={
                        item._id
                      }
                    >

                      <td>
                        <strong>
                          {
                            item.partName
                          }
                        </strong>

                        <br />

                        <small>
                          {
                            item.brand ||
                            'No brand'
                          }
                        </small>
                      </td>

                      <td>
                        {
                          item.category
                        }
                      </td>

                      <td>
                        {
                          item.partNumber ||
                          '-'
                        }
                      </td>

                      <td>
                        <strong>
                          {
                            item.quantity
                          }
                        </strong>

                        <br />

                        <small>
                          Reorder at{' '}
                          {
                            item.reorderLevel
                          }
                        </small>
                      </td>

                      <td>
                        LKR{' '}
                        {item.unitPrice.toLocaleString()}
                      </td>

                      <td>
                        {isLowStock ? (
                          <span className="status waiting">
                            ⚠ Low Stock
                          </span>
                        ) : (
                          <span className="status ready">
                            ✓ In Stock
                          </span>
                        )}
                      </td>

                      <td>

                        <div
                          style={{
                            display:
                              'flex',
                            gap:
                              '6px',
                            flexWrap:
                              'wrap',
                          }}
                        >

                          {/* STOCK IN */}
                          <button
                            type="button"
                            onClick={() =>
                              openStockModal(
                                item,
                                'STOCK IN'
                              )
                            }
                            style={{
                              border:
                                'none',
                              background:
                                '#dcfce7',
                              color:
                                '#166534',
                              padding:
                                '8px 10px',
                              borderRadius:
                                '6px',
                              cursor:
                                'pointer',
                              fontWeight:
                                '600',
                            }}
                          >
                            + Stock In
                          </button>

                          {/* STOCK OUT */}
                          <button
                            type="button"
                            onClick={() =>
                              openStockModal(
                                item,
                                'STOCK OUT'
                              )
                            }
                            style={{
                              border:
                                'none',
                              background:
                                '#fff7ed',
                              color:
                                '#c2410c',
                              padding:
                                '8px 10px',
                              borderRadius:
                                '6px',
                              cursor:
                                'pointer',
                              fontWeight:
                                '600',
                            }}
                          >
                            − Stock Out
                          </button>

                          {/* EDIT */}
                          <button
                            type="button"
                            onClick={() =>
                              openEditForm(
                                item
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
                                '8px 10px',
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

                          {/* HISTORY */}
                          <button
                            type="button"
                            onClick={() =>
                              openHistory(
                                item
                              )
                            }
                            style={{
                              border:
                                'none',
                              background:
                                '#f1f5f9',
                              color:
                                '#334155',
                              padding:
                                '8px 10px',
                              borderRadius:
                                '6px',
                              cursor:
                                'pointer',
                              fontWeight:
                                '600',
                            }}
                          >
                            📜 History
                          </button>

                          {/* DELETE */}
                          <button
                            type="button"
                            onClick={() =>
                              deleteItem(
                                item._id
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
                                '8px 10px',
                              borderRadius:
                                '6px',
                              cursor:
                                'pointer',
                            }}
                          >
                            🗑️
                          </button>

                        </div>

                      </td>

                    </tr>
                  )
                }
              )}

              {filteredItems.length ===
                0 && (
                <tr>
                  <td
                    colSpan={7}
                  >
                    No inventory
                    items found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>
        )}

      </div>

      {/* =================================================
          STOCK IN / STOCK OUT MODAL
      ================================================= */}

      {stockItem && (
        <div
          style={{
            position:
              'fixed',
            inset: 0,
            background:
              'rgba(0,0,0,0.45)',
            display:
              'flex',
            alignItems:
              'center',
            justifyContent:
              'center',
            zIndex: 1000,
            padding:
              '20px',
          }}
        >

          <div
            style={{
              background:
                'white',
              borderRadius:
                '12px',
              padding:
                '25px',
              width:
                '100%',
              maxWidth:
                '500px',
              boxShadow:
                '0 20px 50px rgba(0,0,0,0.2)',
            }}
          >

            <h2>
              {stockType ===
              'STOCK IN'
                ? '📦 Stock In'
                : '📤 Stock Out'}
            </h2>

            <p>
              <strong>
                {
                  stockItem.partName
                }
              </strong>
            </p>

            <p>
              Current Stock:{' '}
              <strong>
                {
                  stockItem.quantity
                }
              </strong>
            </p>

            <label
              style={{
                display:
                  'block',
                marginTop:
                  '15px',
              }}
            >
              Quantity

              <input
                type="number"
                min="1"
                value={
                  stockQuantity
                }
                onChange={(e) =>
                  setStockQuantity(
                    e.target.value
                  )
                }
                placeholder="Enter quantity"
                style={{
                  width:
                    '100%',
                  marginTop:
                    '6px',
                  padding:
                    '10px',
                  border:
                    '1px solid #d1d5db',
                  borderRadius:
                    '6px',
                  boxSizing:
                    'border-box',
                }}
              />
            </label>

            <label
              style={{
                display:
                  'block',
                marginTop:
                  '15px',
              }}
            >
              Performed By

              <input
                value={
                  performedBy
                }
                onChange={(e) =>
                  setPerformedBy(
                    e.target.value
                  )
                }
                placeholder="Admin / Technician name"
                style={{
                  width:
                    '100%',
                  marginTop:
                    '6px',
                  padding:
                    '10px',
                  border:
                    '1px solid #d1d5db',
                  borderRadius:
                    '6px',
                  boxSizing:
                    'border-box',
                }}
              />
            </label>

            <label
              style={{
                display:
                  'block',
                marginTop:
                  '15px',
              }}
            >
              Note

              <textarea
                value={
                  stockNote
                }
                onChange={(e) =>
                  setStockNote(
                    e.target.value
                  )
                }
                placeholder={
                  stockType ===
                  'STOCK IN'
                    ? 'e.g. New supplier delivery'
                    : 'e.g. Used for repair TC-123456'
                }
                rows={3}
                style={{
                  width:
                    '100%',
                  marginTop:
                    '6px',
                  padding:
                    '10px',
                  border:
                    '1px solid #d1d5db',
                  borderRadius:
                    '6px',
                  boxSizing:
                    'border-box',
                  resize:
                    'vertical',
                }}
              />
            </label>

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
                type="button"
                onClick={
                  saveStockTransaction
                }
                disabled={
                  stockSaving
                }
              >
                {stockSaving
                  ? 'Saving...'
                  : '💾 Save Stock Movement'}
              </button>

              <button
                type="button"
                onClick={
                  closeStockModal
                }
                style={{
                  padding:
                    '10px 18px',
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

          </div>

        </div>
      )}

      {/* =================================================
          HISTORY MODAL
      ================================================= */}

      {historyItem && (
        <div
          style={{
            position:
              'fixed',
            inset: 0,
            background:
              'rgba(0,0,0,0.45)',
            display:
              'flex',
            alignItems:
              'center',
            justifyContent:
              'center',
            zIndex: 1000,
            padding:
              '20px',
          }}
        >

          <div
            style={{
              background:
                'white',
              borderRadius:
                '12px',
              padding:
                '25px',
              width:
                '100%',
              maxWidth:
                '900px',
              maxHeight:
                '80vh',
              overflow:
                'auto',
              boxShadow:
                '0 20px 50px rgba(0,0,0,0.2)',
            }}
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

              <div>
                <h2>
                  📜 Stock History
                </h2>

                <p>
                  {
                    historyItem.partName
                  }
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setHistoryItem(
                    null
                  )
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

            {historyLoading ? (
              <p>
                Loading history...
              </p>
            ) : history.length ===
              0 ? (
              <div
                style={{
                  padding:
                    '30px',
                  textAlign:
                    'center',
                  background:
                    '#f8fafc',
                  borderRadius:
                    '8px',
                }}
              >
                No stock movements
                recorded yet.
              </div>
            ) : (
              <div
                style={{
                  overflowX:
                    'auto',
                }}
              >

                <table>
                  <thead>
                    <tr>

                      <th>
                        Date & Time
                      </th>

                      <th>
                        Type
                      </th>

                      <th>
                        Quantity
                      </th>

                      <th>
                        Previous
                      </th>

                      <th>
                        Stock After
                      </th>

                      <th>
                        Performed By
                      </th>

                      <th>
                        Note
                      </th>

                    </tr>
                  </thead>

                  <tbody>

                    {history.map(
                      (record) => (
                        <tr
                          key={
                            record._id
                          }
                        >

                          <td>
                            {new Date(
                              record.createdAt
                            ).toLocaleString()}
                          </td>

                          <td>
                            {record.type ===
                            'STOCK IN' ? (
                              <span
                                style={{
                                  color:
                                    '#166534',
                                  fontWeight:
                                    '700',
                                }}
                              >
                                + STOCK IN
                              </span>
                            ) : (
                              <span
                                style={{
                                  color:
                                    '#c2410c',
                                  fontWeight:
                                    '700',
                                }}
                              >
                                − STOCK OUT
                              </span>
                            )}
                          </td>

                          <td>
                            <strong>
                              {record.type ===
                              'STOCK IN'
                                ? '+'
                                : '-'}
                              {
                                record.quantity
                              }
                            </strong>
                          </td>

                          <td>
                            {
                              record.previousStock
                            }
                          </td>

                          <td>
                            <strong>
                              {
                                record.newStock
                              }
                            </strong>
                          </td>

                          <td>
                            {
                              record.performedBy
                            }
                          </td>

                          <td>
                            {
                              record.note ||
                              '-'
                            }
                          </td>

                        </tr>
                      )
                    )}

                  </tbody>
                </table>

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  )
}

export default InventoryManagement