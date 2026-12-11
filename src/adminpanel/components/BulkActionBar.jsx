import React, { useState } from 'react'
import { Trash2, X, Loader2 } from 'lucide-react'
import Modal from '../../ui/Modal.jsx'
import Button from '../../ui/Button.jsx'

/**
 * Floating bar shown when rows are selected. Offers bulk delete with confirmation.
 *
 * @param {number}   count       – number of selected items
 * @param {string}   noun        – e.g. "lead", "invoice"
 * @param {function} onDelete    – async () => … called after user confirms
 * @param {function} onClear     – clears selection
 */
function BulkActionBar({ count, noun, onDelete, onClear }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (count === 0) return null

  const plural = count === 1 ? noun : `${noun}s`

  const handleConfirm = async () => {
    setDeleting(true)
    try {
      await onDelete()
    } finally {
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 bg-navy-900 text-white px-5 py-3 rounded-xl shadow-lg animate-in slide-in-from-bottom-4 duration-200">
        <span className="text-sm font-medium">{count} {plural} selected</span>
        <button
          onClick={() => setConfirmOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors"
        >
          <Trash2 className="w-4 h-4" /> Delete
        </button>
        <button onClick={onClear} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors" title="Clear selection">
          <X className="w-4 h-4" />
        </button>
      </div>

      <Modal open={confirmOpen} onClose={() => !deleting && setConfirmOpen(false)} title="Confirm deletion">
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to delete <strong>{count} {plural}</strong>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirm} disabled={deleting}>
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {deleting ? 'Deleting…' : `Delete ${count} ${plural}`}
          </Button>
        </div>
      </Modal>
    </>
  )
}

export default BulkActionBar
