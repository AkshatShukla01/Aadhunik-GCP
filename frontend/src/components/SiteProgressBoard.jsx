import React from 'react';
import {
  Inbox,
  Check,
  XCircle,
  Plus,
  Calendar,
  ArrowLeft,
  ArrowRight,
  X,
} from 'lucide-react';
import { KANBAN_STAGES } from '../constants/billConstants';

export default function SiteProgressBoard({
  todayIso,
  pendingEnquiries,
  isRequestsSidebarOpen,
  setIsRequestsSidebarOpen,
  handleApproveEnquiry,
  handleRejectEnquiry,
  ownerClientName, setOwnerClientName,
  ownerLocation, setOwnerLocation,
  ownerPhone, setOwnerPhone,
  ownerEmail, setOwnerEmail,
  ownerTankCountInput, setOwnerTankCountInput,
  ownerTanks, setOwnerTanks,
  ownerErrors, setOwnerErrors,
  isAddingSiteJob,
  handleOwnerAddJob,
  handleTankCountInputChange,
  handleTankCountInputBlur,
  updateTankField,
  jobs,
  leadScheduleDates,
  setLeadScheduleDates,
  handleScheduleLeadWithDate,
  handleUpdateScheduledDate,
  handleToggleTankCompletion,
  handleMoveJobStage,
  handleGenerateBillFromJob,
  setEndTaskConfirmJob,
  billedArchive,
  recentBills = [],
  onEditSavedBill,
  onDeleteDraftBill,
}) {
  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* LEFT SIDEBAR: INCOMING CUSTOMER REQUESTS */}
        <aside className="w-full lg:w-80 flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div
            onClick={() => setIsRequestsSidebarOpen(!isRequestsSidebarOpen)}
            className="bg-[#0F1111] text-white px-4 py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-[#00A8E1]" />
              <span className="text-xs font-black uppercase tracking-wider">Incoming Requests</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#007185] text-white text-[11px] font-black">
              {pendingEnquiries.length}
            </span>
          </div>

          {isRequestsSidebarOpen && (
            <div className="p-3.5 space-y-3 max-h-[680px] overflow-y-auto bg-slate-50/60">
              {pendingEnquiries.length === 0 ? (
                <div className="text-center py-8 px-3 text-xs text-slate-500">
                  No pending customer requests. New website enquiries appear here for approval.
                </div>
              ) : (
                pendingEnquiries.map((enq) => {
                  const tList = enq.tanks || [];
                  return (
                    <div key={enq.id} className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-slate-950">{enq.fullName}</div>
                          <div className="text-[11px] font-semibold text-[#007185]">{enq.phone}</div>
                        </div>
                        <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                          {tList.length || enq.totalTanks} Tanks
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-700 space-y-0.5">
                        {enq.address && <div className="font-semibold text-slate-900">{enq.address}</div>}
                        <div className="text-slate-600">
                          {enq.propertyCategory} • Pref: <span className="font-semibold text-slate-900">{enq.preferredDate}</span>
                        </div>
                      </div>

                      {tList.length > 0 && (
                        <div className="bg-slate-50 p-2 rounded-lg border border-slate-200/80 space-y-1">
                          {tList.map((tk, idx) => (
                            <div key={idx} className="text-[10px] font-semibold text-slate-800 flex justify-between">
                              <span>#{idx + 1} {tk.type}</span>
                              <span className="font-bold text-slate-950">{tk.size}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveEnquiry(enq)}
                          className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectEnquiry(enq)}
                          className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold transition"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </aside>

        {/* MAIN AREA: OWNER ADD SITE + 4-COLUMN SITE PROGRESS BOARD */}
        <div className="flex-1 w-full space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-black text-[#0F1111] tracking-tight">
                Site Progress & Tank Completion Tracker
              </h2>
              <p className="text-xs text-slate-600">
                Add client sites, assign dates to schedule tasks, update delayed dates, and track daily completed tanks vs remaining tanks.
              </p>
            </div>

            <form onSubmit={handleOwnerAddJob} noValidate className="space-y-3 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                <div>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={ownerClientName}
                    onChange={(e) => { setOwnerClientName(e.target.value); if (ownerErrors.clientName) setOwnerErrors({ ...ownerErrors, clientName: '' }); }}
                    placeholder="Client / Institution Name *"
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white text-slate-950 focus:outline-[#007185] ${ownerErrors.clientName ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                  />
                  {ownerErrors.clientName && <p className="text-[10px] font-semibold text-red-600 mt-1">{ownerErrors.clientName}</p>}
                </div>
                <div>
                  <input
                    type="text"
                    required
                    maxLength={300}
                    value={ownerLocation}
                    onChange={(e) => { setOwnerLocation(e.target.value); if (ownerErrors.location) setOwnerErrors({ ...ownerErrors, location: '' }); }}
                    placeholder="Site Address / Area *"
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white text-slate-950 focus:outline-[#007185] ${ownerErrors.location ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                  />
                  {ownerErrors.location && <p className="text-[10px] font-semibold text-red-600 mt-1">{ownerErrors.location}</p>}
                </div>
                <div>
                  <input
                    type="tel"
                    maxLength={14}
                    value={ownerPhone}
                    onChange={(e) => { setOwnerPhone(e.target.value); if (ownerErrors.phone) setOwnerErrors({ ...ownerErrors, phone: '' }); }}
                    placeholder="Contact Number (10 digits)"
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white text-slate-950 focus:outline-[#007185] ${ownerErrors.phone ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                  />
                  {ownerErrors.phone && <p className="text-[10px] font-semibold text-red-600 mt-1">{ownerErrors.phone}</p>}
                </div>
                <div>
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => { setOwnerEmail(e.target.value); if (ownerErrors.email) setOwnerErrors({ ...ownerErrors, email: '' }); }}
                    placeholder="Email Address (Optional)"
                    className={`w-full px-3 py-2 text-xs rounded-lg border bg-white text-slate-950 focus:outline-[#007185] ${ownerErrors.email ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                  />
                  {ownerErrors.email && <p className="text-[10px] font-semibold text-red-600 mt-1">{ownerErrors.email}</p>}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold text-slate-700 whitespace-nowrap">No. of Tanks:</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={ownerTankCountInput}
                      onChange={(e) => {
                        handleTankCountInputChange(e.target.value, setOwnerTankCountInput, ownerTanks, setOwnerTanks, 'RCC');
                        if (ownerErrors.tankCount) setOwnerErrors({ ...ownerErrors, tankCount: '' });
                      }}
                      onBlur={(e) => handleTankCountInputBlur(e.target.value, setOwnerTankCountInput, ownerTanks, setOwnerTanks, 'RCC')}
                      className={`w-full px-2.5 py-2 text-xs font-black rounded-lg border bg-white text-slate-950 focus:outline-[#007185] ${ownerErrors.tankCount ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                    />
                  </div>
                  {ownerErrors.tankCount && <p className="text-[10px] font-semibold text-red-600 mt-1">{ownerErrors.tankCount}</p>}
                </div>
              </div>

              <div className={`flex flex-wrap items-center gap-2 bg-slate-50 p-3 rounded-xl border ${ownerErrors.tanks ? 'border-red-400' : 'border-slate-200'}`}>
                {ownerTanks.map((tk, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                    <span className="text-[10px] font-black text-slate-700">Tank #{idx + 1}</span>
                    <select
                      value={tk.type}
                      onChange={(e) => updateTankField(ownerTanks, setOwnerTanks, idx, 'type', e.target.value)}
                      className="text-[11px] font-semibold border border-slate-300 rounded px-1.5 py-0.5 text-slate-900"
                    >
                      <option value="RCC">RCC</option>
                      <option value="PVC">PVC</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={tk.size}
                      onChange={(e) => {
                        updateTankField(ownerTanks, setOwnerTanks, idx, 'size', e.target.value);
                        if (ownerErrors.tanks) setOwnerErrors({ ...ownerErrors, tanks: '' });
                      }}
                      placeholder="Size (e.g. 7000 Ltr.)"
                      className="w-28 text-[11px] border border-slate-300 rounded px-2 py-0.5 text-slate-950 focus:outline-[#007185]"
                    />
                  </div>
                ))}
                {ownerErrors.tanks && <span className="text-[10px] font-semibold text-red-600 w-full">{ownerErrors.tanks}</span>}
                <button
                  type="submit"
                  disabled={isAddingSiteJob}
                  className={`ml-auto flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-bold transition shadow-xs ${
                    isAddingSiteJob ? 'bg-slate-400 cursor-not-allowed' : 'bg-[#007185] hover:bg-[#005a6a]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" /> {isAddingSiteJob ? 'Adding...' : 'Add to Lead Received'}
                </button>
              </div>
            </form>
          </div>

          {/* 4-COLUMN BOARD */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {KANBAN_STAGES.map((stageName, sIdx) => {
              const stageJobs = jobs.filter((j) => j.stage === stageName);
              return (
                <div key={stageName} className="bg-slate-50/90 rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-3 min-h-[440px]">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-[11px] font-black text-slate-950 uppercase tracking-wider">
                      {sIdx + 1}. {stageName}
                    </span>
                    <span className="w-5 h-5 rounded-full bg-white text-[11px] font-bold text-slate-900 flex items-center justify-center border border-slate-300">
                      {stageJobs.length}
                    </span>
                  </div>

                  {stageJobs.length === 0 ? (
                    <div className="text-center py-12 text-[11px] text-slate-400 italic">
                      No jobs in {stageName}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {stageJobs.map((job) => {
                        const remaining = Math.max(0, job.totalTanks - job.completedTanks);
                        const allCompleted = job.completedTanks >= job.totalTanks;

                        return (
                          <div key={job.id} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2.5">
                            <div>
                              <div className="text-xs font-black text-slate-950">{job.clientName}</div>
                              {job.location && (
                                <div className="text-[10px] text-slate-500 font-medium">{job.location}</div>
                              )}
                            </div>

                            {stageName === 'Lead Received' && (
                              <div className="bg-sky-50/80 p-2 rounded-lg border border-sky-200 space-y-1.5">
                                <label className="text-[10px] font-bold text-[#007185] flex items-center gap-1">
                                  <Calendar className="w-3 h-3" /> Schedule Date:
                                </label>
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="date"
                                    min={todayIso}
                                    value={leadScheduleDates[job.id] ?? job.scheduledDate ?? ''}
                                    onChange={(e) =>
                                      setLeadScheduleDates({ ...leadScheduleDates, [job.id]: e.target.value })
                                    }
                                    className="flex-1 min-w-0 text-[10px] font-bold border border-slate-300 rounded px-1.5 py-1 bg-white text-slate-950 focus:outline-[#007185]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleScheduleLeadWithDate(job)}
                                    className="px-2.5 py-1 rounded bg-[#007185] hover:bg-[#005a6a] text-white text-[10px] font-bold whitespace-nowrap"
                                  >
                                    Schedule
                                  </button>
                                </div>
                              </div>
                            )}

                            {stageName === 'Task Scheduled' && (
                              <div className="bg-amber-50/80 p-2 rounded-lg border border-amber-200 space-y-1">
                                <div className="flex items-center justify-between text-[10px] font-bold text-amber-900">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" /> Scheduled Date:
                                  </span>
                                  <span className="text-[9px] text-amber-700">(Editable if delayed)</span>
                                </div>
                                <input
                                  type="date"
                                  min={todayIso}
                                  value={job.scheduledDate || ''}
                                  onChange={(e) => handleUpdateScheduledDate(job, e.target.value)}
                                  className="w-full text-[11px] font-black border border-amber-300 rounded px-2 py-1 bg-white text-slate-950 focus:outline-amber-600"
                                />
                              </div>
                            )}

                            {(stageName === 'In Progress' || stageName === 'Completed') && job.scheduledDate && (
                              <div className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-[#007185]" /> Scheduled: {job.scheduledDate}
                              </div>
                            )}

                            <div className="grid grid-cols-3 gap-1 text-center bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                              <div>
                                <div className="text-[9px] font-bold text-slate-500 uppercase">Total</div>
                                <div className="text-xs font-black text-slate-950">{job.totalTanks}</div>
                              </div>
                              <div className="border-x border-slate-200">
                                <div className="text-[9px] font-bold text-emerald-700 uppercase">Today</div>
                                <div className="text-xs font-black text-emerald-700">{job.completedToday}</div>
                              </div>
                              <div>
                                <div className="text-[9px] font-bold text-amber-700 uppercase">Remaining</div>
                                <div className="text-xs font-black text-amber-700">{remaining}</div>
                              </div>
                            </div>

                            <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5">
                              {(job.tanks || []).map((tk, tIdx) => (
                                <label
                                  key={tIdx}
                                  className={`flex items-center justify-between gap-1.5 px-2 py-1 rounded border text-[10px] cursor-pointer transition ${
                                    tk.completed
                                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950 line-through'
                                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 font-semibold truncate">
                                    <input
                                      type="checkbox"
                                      checked={!!tk.completed}
                                      onChange={() => handleToggleTankCompletion(job, tIdx)}
                                      className="accent-emerald-600 rounded"
                                    />
                                    #{tIdx + 1} {tk.type}
                                  </span>
                                  <span className="font-bold whitespace-nowrap">{tk.size}</span>
                                </label>
                              ))}
                            </div>

                            <div className="pt-2 border-t border-slate-100 space-y-1.5">
                              <div className="flex items-center justify-between gap-1">
                                <button
                                  type="button"
                                  disabled={sIdx === 0}
                                  onClick={() => handleMoveJobStage(job, -1)}
                                  className="flex items-center gap-0.5 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-800 disabled:opacity-30"
                                >
                                  <ArrowLeft className="w-3 h-3" /> Prev
                                </button>

                                {!allCompleted && (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveJobStage(job, 1)}
                                    className="flex items-center gap-0.5 px-2 py-1 rounded bg-[#007185] hover:bg-[#005a6a] text-white text-[10px] font-bold"
                                  >
                                    Next <ArrowRight className="w-3 h-3" />
                                  </button>
                                )}
                              </div>

                              {stageName === 'Completed' && allCompleted && (
                                <div className="grid grid-cols-2 gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => handleGenerateBillFromJob(job)}
                                    className="py-1.5 px-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition shadow-xs"
                                  >
                                    Generate Bill
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEndTaskConfirmJob(job)}
                                    className="py-1.5 px-2 rounded bg-zinc-800 hover:bg-zinc-950 text-white text-[10px] font-bold transition shadow-xs"
                                  >
                                    End Task
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Last 10 Created / Saved Bills (View & Edit) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-black uppercase tracking-wider text-slate-800">
                Last 10 Created / Saved Bills
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                Click Edit to open in Admin Bill ERP
              </span>
            </div>

            {recentBills.length === 0 ? (
              <div className="text-xs text-slate-500 italic py-3">
                No saved or created bills yet. Save a Draft or Approve a bill from Admin Bill ERP to see it here.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {recentBills.slice(0, 10).map((b) => (
                  <div key={b.id || b.billNumber} className="relative p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-slate-950 truncate">{b.institutionName || 'CLIENT'}</span>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                              String(b.status).toUpperCase() === 'APPROVED'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {String(b.status).toUpperCase() === 'APPROVED' ? 'APPROVED' : 'DRAFT'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteDraftBill && onDeleteDraftBill(b)}
                            title="Remove Bill"
                            className="p-0.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                            >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-700">
                        Bill #{b.billNumber} • {b.billDate || ''}
                      </div>
                      <div className="text-[11px] font-bold text-[#007185]">
                        ₹ {Number(b.grandTotal || b.subTotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditSavedBill && onEditSavedBill(b)}
                      className="w-full py-1.5 rounded-lg bg-[#0F1111] hover:bg-slate-800 text-white text-[11px] font-bold transition"
                    >
                      Edit Bill
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {billedArchive.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <div className="text-xs font-black uppercase tracking-wider text-slate-800">
                Closed & Billed Tasks Log
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {billedArchive.slice(0, 10).map((item) => (
                  <div key={item.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-950">{item.clientName}</div>
                      <div className="text-[10px] text-slate-600">
                        {item.totalTanks} Tanks {item.billNumberRef ? `• Bill #${item.billNumberRef}` : ''}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                        item.billSourceType === 'SELF_CREATED_BILL'
                          ? 'bg-purple-50 text-purple-800 border-purple-200'
                          : item.billSourceType === 'SYSTEM_GENERATED'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-zinc-200 text-zinc-800 border-zinc-300'
                      }`}
                    >
                      {item.billSourceType === 'SELF_CREATED_BILL'
                        ? 'Self Created Bill'
                        : item.billSourceType === 'SYSTEM_GENERATED'
                        ? 'System Generated'
                        : 'Ended (No Bill)'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}