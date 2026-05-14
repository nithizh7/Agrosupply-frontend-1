import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { getUsers } from '../api/userApi'
import { getAllInventory } from '../api/inventoryApi'
import { getMovements } from '../api/stockMovementApi'
import { getAllRequests, getRequestsByFarmer } from '../api/requestApi'
import { getAllDeliveries, getDeliveriesByAgent } from '../api/deliveryApi'
import { getAllInvoices, getInvoicesByFarmer } from '../api/invoiceApi'
import { getSupplierOrders } from '../api/supplierOrderApi'

const NotificationContext = createContext(null)

// Poll interval — 30 seconds
const POLL_MS = 30000

// Generate a unique ID for each notification
let notifId = 0
const newId = () => ++notifId

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])

  // Snapshot refs — hold last known state to detect changes between polls
  const snap = useRef({})
  const intervalRef = useRef(null)

  const add = useCallback((type, message, link = null) => {
    setNotifications(prev => [
      { id: newId(), type, message, link, time: new Date(), read: false },
      ...prev,
    ].slice(0, 50)) // Keep max 50 notifications
  }, [])

  const markRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }, [])

  const dismiss = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  // ── Poll functions per role ──────────────────────────────────────────────

  const pollAdmin = useCallback(async () => {
    try {
      // 1. New pending users
      const usersRes = await getUsers()
      const pendingUsers = usersRes.data.filter(u => u.status === 'PENDING')
      const prevPendingIds = snap.current.pendingUserIds || []
      pendingUsers.forEach(u => {
        if (!prevPendingIds.includes(u.id)) {
          add('user', `New user "${u.name}" (${u.role}) is awaiting approval.`, '/users')
        }
      })
      snap.current.pendingUserIds = pendingUsers.map(u => u.id)

      // 2. Low stock items (qty < 50)
      const invRes = await getAllInventory()
      const lowStock = invRes.data.filter(i => i.quantityAvailable < 50)
      const prevLowIds = snap.current.lowStockIds || []
      lowStock.forEach(i => {
        if (!prevLowIds.includes(i.id)) {
          add('stock', `Low stock: "${i.productName}" at ${i.warehouseName} — only ${i.quantityAvailable} ${i.productUnit} left.`, '/inventory')
        }
      })
      snap.current.lowStockIds = lowStock.map(i => i.id)

      // 3. New stock transfer requests
      const movRes = await getMovements()
      const pendingMoves = movRes.data.filter(m => m.status === 'PENDING')
      const prevMoveIds = snap.current.pendingMoveIds || []
      pendingMoves.forEach(m => {
        if (!prevMoveIds.includes(m.id)) {
          add('transfer', `Stock transfer requested: "${m.productName}" from ${m.fromWarehouseName} to ${m.toWarehouseName}.`, '/stock-movements')
        }
      })
      snap.current.pendingMoveIds = pendingMoves.map(m => m.id)

    } catch (e) { /* silent fail */ }
  }, [add])

  const pollFarmer = useCallback(async () => {
    if (!user?.id) return
    try {
      // 1. Request status changes
      const reqRes = await getRequestsByFarmer(user.id)
      const requests = reqRes.data
      const prevStatuses = snap.current.requestStatuses || {}
      requests.forEach(r => {
        const prev = prevStatuses[r.id]
        if (prev && prev !== r.status) {
          if (r.status === 'DELIVERED') {
            add('success', `Your request #${r.id} has been delivered! An invoice has been generated.`, '/requests')
          } else if (r.status === 'CANCELLED') {
            add('warning', `Your request #${r.id} has been cancelled.`, '/requests')
          }
        }
      })
      snap.current.requestStatuses = Object.fromEntries(requests.map(r => [r.id, r.status]))

      // 2. New unpaid invoices
      const invRes = await getInvoicesByFarmer(user.id)
      const unpaid = invRes.data.filter(i => i.status === 'UNPAID')
      const prevInvIds = snap.current.unpaidInvoiceIds || []
      unpaid.forEach(i => {
        if (!prevInvIds.includes(i.id)) {
          add('invoice', `New invoice #${i.id} generated — ₹${Number(i.totalAmount).toLocaleString()} due.`, '/invoices')
        }
      })
      snap.current.unpaidInvoiceIds = unpaid.map(i => i.id)

    } catch (e) { /* silent fail */ }
  }, [user?.id, add])

  const pollDelivery = useCallback(async () => {
    if (!user?.id) return
    try {
      const delRes = await getDeliveriesByAgent(user.id)
      const active = delRes.data.filter(d => d.status === 'IN_PROGRESS')
      const prevIds = snap.current.activeDeliveryIds || []
      active.forEach(d => {
        if (!prevIds.includes(d.id)) {
          add('delivery', `New delivery #${d.id} assigned to you — for ${d.farmerName}.`, '/deliveries')
        }
      })
      snap.current.activeDeliveryIds = active.map(d => d.id)
    } catch (e) { /* silent fail */ }
  }, [user?.id, add])

  const pollWarehouse = useCallback(async () => {
    try {
      // 1. New pending transfer requests
      const movRes = await getMovements()
      const pending = movRes.data.filter(m => m.status === 'PENDING')
      const prevPendingIds = snap.current.whPendingMoveIds || []
      pending.forEach(m => {
        if (!prevPendingIds.includes(m.id)) {
          add('transfer', `New transfer request: "${m.productName}" — ${m.quantity} units from ${m.fromWarehouseName}.`, '/stock-movements')
        }
      })
      snap.current.whPendingMoveIds = pending.map(m => m.id)

      // 2. Transfers resolved (approved or rejected)
      const prevStatuses = snap.current.moveStatuses || {}
      movRes.data.forEach(m => {
        const prev = prevStatuses[m.id]
        if (prev === 'PENDING' && m.status === 'APPROVED') {
          add('success', `Transfer #${m.id} for "${m.productName}" was approved.`, '/stock-movements')
        } else if (prev === 'PENDING' && m.status === 'REJECTED') {
          add('warning', `Transfer #${m.id} for "${m.productName}" was rejected.`, '/stock-movements')
        }
      })
      snap.current.moveStatuses = Object.fromEntries(movRes.data.map(m => [m.id, m.status]))

      // 3. Low stock alert
      const invRes = await getAllInventory()
      const lowStock = invRes.data.filter(i => i.quantityAvailable < 50)
      const prevLowIds = snap.current.whLowStockIds || []
      lowStock.forEach(i => {
        if (!prevLowIds.includes(i.id)) {
          add('stock', `Low stock alert: "${i.productName}" at ${i.warehouseName} — ${i.quantityAvailable} ${i.productUnit} remaining.`, '/inventory')
        }
      })
      snap.current.whLowStockIds = lowStock.map(i => i.id)

    } catch (e) { /* silent fail */ }
  }, [add])

  const pollProcurement = useCallback(async () => {
    try {
      const ordRes = await getSupplierOrders()
      const prevStatuses = snap.current.orderStatuses || {}
      ordRes.data.forEach(o => {
        const prev = prevStatuses[o.id]
        if (prev === 'PENDING' && o.status === 'DELIVERED') {
          add('success', `Supplier order #${o.id} from "${o.supplierName}" has been delivered to warehouse.`, '/supplier-orders')
        } else if (prev === 'PENDING' && o.status === 'CANCELLED') {
          add('warning', `Supplier order #${o.id} from "${o.supplierName}" was cancelled.`, '/supplier-orders')
        }
      })
      snap.current.orderStatuses = Object.fromEntries(ordRes.data.map(o => [o.id, o.status]))
    } catch (e) { /* silent fail */ }
  }, [add])

  // ── Polling setup ────────────────────────────────────────────────────────

  const poll = useCallback(() => {
    if (!user?.role) return
    switch (user.role) {
      case 'ADMIN':       pollAdmin();       break
      case 'FARMER':      pollFarmer();      break
      case 'DELIVERY':    pollDelivery();    break
      case 'WAREHOUSE':   pollWarehouse();   break
      case 'PROCUREMENT': pollProcurement(); break
    }
  }, [user?.role, pollAdmin, pollFarmer, pollDelivery, pollWarehouse, pollProcurement])

  useEffect(() => {
    if (!user) {
      // Clear everything on logout
      snap.current = {}
      setNotifications([])
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }

    // Initial poll after a short delay (let page load first)
    const init = setTimeout(() => poll(), 3000)

    // Then poll every POLL_MS
    intervalRef.current = setInterval(poll, POLL_MS)

    return () => {
      clearTimeout(init)
      clearInterval(intervalRef.current)
    }
  }, [user, poll])

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markRead, markAllRead, dismiss }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => useContext(NotificationContext)
