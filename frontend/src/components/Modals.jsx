import React from 'react';
import { CheckCircle } from 'lucide-react';

export function EndTaskModal({ job, onCancel, onConfirm }) {
  if (!job) return null;
  return (
    <div className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-slate-200 shadow-2xl">
        <h3 className="text-lg font-black text-slate-950 tracking-tight">
          End Task Without Sending Bill?
        </h3>
        <p className="text-xs text-slate-700 mt-2 leading-relaxed">
          Are you sure you want to end the task for <strong>{job.clientName}</strong> without generating a system bill? This will remove the task from the Completed section.
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-full transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2 text-xs font-bold bg-zinc-900 text-white rounded-full hover:bg-zinc-800 transition shadow-md"
          >
            Yes, End Task
          </button>
        </div>
      </div>
    </div>
  );
}

export function BillApprovalModal({ show, uploadedBillFile, isDispatching, onCancel, onApprove }) {
  if (!show) return null;
  return (
    <div className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-slate-200 shadow-2xl">
        <h3 className="text-lg font-black text-slate-950 tracking-tight">
          Confirm Final Bill Approval
        </h3>
        <p className="text-xs text-slate-700 mt-2 leading-relaxed">
          Are you sure you want to approve and submit this bill ({uploadedBillFile ? 'Self Created Bill' : 'System Generated'})? Once confirmed, the bill will be finalized, emailed to the client (if email is provided), and any linked task will be removed from the Completed section.
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isDispatching}
            onClick={onCancel}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-full transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Cancel / Keep Editing
          </button>
          <button
            type="button"
            disabled={isDispatching}
            onClick={onApprove}
            className={`px-5 py-2 text-xs font-bold rounded-full transition shadow-md ${
              isDispatching
                ? 'bg-slate-400 text-slate-100 opacity-60 cursor-not-allowed pointer-events-none'
                : 'bg-[#007185] text-white hover:bg-[#005a6a]'
            }`}
          >
            {isDispatching ? 'Processing & Sending...' : 'I Agree — Approve & Dispatch'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastNotification({ message }) {
  if (!message) return null;
  return (
    <div className="no-print fixed bottom-5 right-5 z-50 bg-[#0F1111] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-800 flex items-center gap-3">
      <CheckCircle className="w-5 h-5 text-emerald-400" />
      <span className="text-xs font-semibold">{message}</span>
    </div>
  );
}

export function DeleteDraftModal({ bill, onCancel, onConfirm }) {
  if (!bill) return null;
  const isApproved = String(bill.status).toUpperCase() === 'APPROVED';
  return (
    <div className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-slate-200 shadow-2xl">
        <h3 className="text-lg font-black text-slate-950 tracking-tight">
          Delete {isApproved ? 'Saved' : 'Draft'} Bill?
        </h3>
        <p className="text-xs text-slate-700 mt-2 leading-relaxed">
          Are you sure you want to remove the {isApproved ? 'approved' : 'draft'} bill{' '}
          <strong>#{bill.billNumber}</strong> for{' '}
          <strong>{bill.institutionName || 'CLIENT'}</strong>? This action cannot be undone.
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-full transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2 text-xs font-bold bg-red-600 text-white rounded-full hover:bg-red-700 transition shadow-md"
          >
            Yes, Delete Bill
          </button>
        </div>
      </div>
    </div>
  );
}
