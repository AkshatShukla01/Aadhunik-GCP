import React, { useState, useRef, useEffect } from 'react';
import {
  Percent,
  Landmark,
  RefreshCw,
  Printer,
  Eye,
  Plus,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  ChevronDown,
  Upload,
  CheckCircle,
} from 'lucide-react';
import { DEFAULT_LOGO_URL, BRAND_INFO } from '../constants/billConstants';
import { STAMP_IMAGE_DATA } from '../assets/stampData';
import AutoWrapTextarea from './AutoWrapTextarea';

export default function BillErp({
  languageSelectId,
  lang, setLang,
  t,
  brandLoc,
  gstEnabled, setGstEnabled,
  showBankDetails, setShowBankDetails,
  uploadedBillFile,
  handleResetToDefaultBill,
  isPreviewMode, setIsPreviewMode,
  activeBillingJobId, setActiveBillingJobId,
  paginatedRows,
  billNo, setBillNo,
  date, setDate,
  woNo, setWoNo,
  institutionName, setInstitutionName,
  institutionAddress, setInstitutionAddress,
  mobile, setMobile,
  email, setEmail,
  jobDetail, setJobDetail,
  columns,
  handleRenameColumn,
  handleMoveColumn,
  handleDeleteColumn,
  handleAddColumn,
  handleRowCellChange,
  handleDeleteRow,
  handleAddRow,
  subTotal,
  cgstPercent, setCgstPercent, cgstAmt,
  sgstPercent, setSgstPercent, sgstAmt,
  igstPercent, setIgstPercent, igstAmt,
  grandTotal,
  autoAmountInWords,
  paymentBankBranch, setPaymentBankBranch,
  chequeNo, setChequeNo,
  bankHolderName, setBankHolderName,
  bankAccountNo, setBankAccountNo,
  bankIfscCode, setBankIfscCode,
  bankBranchName, setBankBranchName,
  handleSelfBillUpload,
  setShowApprovalModal,
  handleSaveDraftBill,
  isSavingDraft,
  handleDownloadCdr,
  handleDownloadPdf,
}) {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const downloadMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target)) {
        setShowDownloadMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const cellPaddingClass = 'p-1.5';
  const rowTextClass = 'text-[11.5px] leading-snug';
  const footerSpacingClass = 'mt-2.5 pt-2 space-y-1.5 text-xs';
  const stampSizeClass = 'w-20 h-20';

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="no-print bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <label htmlFor={languageSelectId} className="text-xs font-bold text-slate-800 uppercase">
                Language:
              </label>
              <select
                id={languageSelectId}
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="border border-slate-400 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white text-slate-950 focus:outline-[#007185]"
              >
                <option value="en">English (100%)</option>
                <option value="hi">हिन्दी (100%)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setGstEnabled(!gstEnabled)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                gstEnabled
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Percent className="w-3.5 h-3.5" />
              {gstEnabled ? 'GST Section: ON' : '+ Add GST Section'}
            </button>

            <button
              type="button"
              onClick={() => setShowBankDetails(!showBankDetails)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                showBankDetails
                  ? 'bg-[#007185] text-white border-[#005a6a]'
                  : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Landmark className="w-3.5 h-3.5" />
              {showBankDetails ? 'Bank Details: ON' : '+ Add Bank Details'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {uploadedBillFile && (
              <button
                type="button"
                onClick={handleResetToDefaultBill}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition shadow-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh to Default Bill
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-900 border border-slate-300 hover:bg-slate-200 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Print A4
            </button>
            {!uploadedBillFile && (
              <button
                type="button"
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition shadow-sm ${
                  isPreviewMode ? 'bg-[#007185] text-white' : 'bg-[#0F1111] text-white hover:bg-slate-800'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                {isPreviewMode ? 'Edit Mode' : 'Preview A4'}
              </button>
            )}
          </div>
        </div>

        {activeBillingJobId && (
          <div className="text-xs font-bold text-[#007185] bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-lg flex items-center justify-between">
            <span>
              Preparing Final Bill for Completed Task • Mode: <strong>{uploadedBillFile ? 'Self Created Bill' : 'System Generated'}</strong>
            </span>
            <button
              type="button"
              onClick={() => setActiveBillingJobId(null)}
              className="text-slate-600 hover:text-slate-950 underline text-[11px]"
            >
              Unlink Task
            </button>
          </div>
        )}
      </div>

      {uploadedBillFile ? (
        <div className="max-w-4xl mx-auto bg-white border-2 border-zinc-950 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-300 pb-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider bg-purple-100 text-purple-900 px-2.5 py-1 rounded">
                Self Created Bill Uploaded
              </span>
              <span className="ml-3 text-xs font-bold text-slate-800">{uploadedBillFile.name}</span>
            </div>
            <button
              type="button"
              onClick={handleResetToDefaultBill}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh (Back to System Bill)
            </button>
          </div>

          <div className="w-full min-h-[750px] flex items-center justify-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
            {uploadedBillFile.isImage ? (
              <img
                src={uploadedBillFile.url}
                alt="Uploaded Custom Bill"
                className="max-w-full max-h-[850px] object-contain"
              />
            ) : (
              <iframe
                src={uploadedBillFile.url}
                title="Uploaded Bill Document"
                className="w-full h-[800px] border-none"
              />
            )}
          </div>
        </div>
      ) : (
        <div className="a4-print-wrapper space-y-8 flex flex-col items-center">
          {paginatedRows.map((pageRows, pageIndex) => {
            const isLastPage = pageIndex === paginatedRows.length - 1;
            const hasNextPage = pageIndex < paginatedRows.length - 1;

            return (
              <div
                key={pageIndex}
                style={{ width: '210mm', height: '296.5mm' }}
                className={`a4-sheet ${hasNextPage ? 'multi-page-break' : ''} bg-white p-[10mm] border-2 border-zinc-950 text-zinc-950 shadow-[0_12px_40px_rgba(0,0,0,0.12)] flex flex-col justify-between relative box-border overflow-hidden`}
              >
                <div className="w-full h-full border-2 border-zinc-950 p-[6mm] flex flex-col justify-between box-border">
                  <div className="flex-shrink-0">
                    {/* HEADER BLOCK */}
                    <div className="grid grid-cols-12 border-b-2 border-zinc-950 pb-2.5 items-center">
                      <div className="col-span-8 pr-2 self-stretch flex items-center justify-center gap-3.5">
                        <img
                          src={DEFAULT_LOGO_URL}
                          alt="Aadhunik Water Care Logo"
                          className="w-16 h-16 my-auto block object-contain border-0 outline-none bg-transparent flex-shrink-0"
                        />
                        <div className="flex flex-col items-center justify-center text-center">
                          <h1 className="text-[19px] sm:text-[20.5px] font-black tracking-tight uppercase text-zinc-950 whitespace-nowrap leading-tight">
                            {brandLoc.title}
                          </h1>
                          <p className="text-[11px] font-bold text-zinc-900 mt-1 text-center leading-snug">
                            {brandLoc.address}
                          </p>
                          <p className="text-xs font-black text-zinc-950 mt-0.5 text-center">
                            {brandLoc.mobileLabel} : {BRAND_INFO.mobile}
                          </p>
                        </div>
                      </div>

                      <div className="col-span-4 border-l-2 border-zinc-950 pl-3 flex flex-col justify-between text-xs font-semibold space-y-1 text-zinc-950">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold whitespace-nowrap">{t.billNo}</span>
                          <input
                            type="text"
                            value={billNo}
                            onChange={(e) => setBillNo(e.target.value)}
                            disabled={isPreviewMode}
                            className="w-24 text-right border-b border-dotted border-zinc-800 bg-transparent px-1 focus:outline-none font-black text-zinc-950"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold whitespace-nowrap">{t.date}</span>
                          <input
                            type="text"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            disabled={isPreviewMode}
                            className="w-24 text-right border-b border-dotted border-zinc-800 bg-transparent px-1 focus:outline-none font-semibold text-zinc-950"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold whitespace-nowrap">{t.woNo}</span>
                          <input
                            type="text"
                            value={woNo}
                            onChange={(e) => setWoNo(e.target.value)}
                            disabled={isPreviewMode}
                            placeholder="...................."
                            className="w-24 text-right border-b border-dotted border-zinc-800 bg-transparent px-1 focus:outline-none text-zinc-950"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="text-center my-2">
                      <span className="text-sm font-black uppercase underline tracking-wider text-zinc-950">
                        {t.receiptTitle}
                      </span>
                    </div>

                    <div className="text-xs font-semibold space-y-1.5 mt-1.5 text-zinc-950">
                      <div className="flex items-start gap-2">
                        <span className="font-bold whitespace-nowrap pt-0.5">{t.instName} :</span>
                        <AutoWrapTextarea
                          rows={1}
                          value={institutionName}
                          onChange={(e) => setInstitutionName(e.target.value)}
                          disabled={isPreviewMode}
                          placeholder="................................................................................................."
                          className="flex-1 font-bold border-b border-dotted border-zinc-800 px-1 uppercase text-zinc-950 leading-snug"
                        />
                      </div>
                      <div className="flex items-start">
                        <AutoWrapTextarea
                          rows={1}
                          value={institutionAddress}
                          onChange={(e) => setInstitutionAddress(e.target.value)}
                          disabled={isPreviewMode}
                          placeholder=".............................................................................................................................................."
                          className="w-full border-b border-dotted border-zinc-800 px-1 text-zinc-900 leading-snug"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-baseline">
                          <span className="font-bold mr-2 whitespace-nowrap">{t.mob}</span>
                          <input
                            type="text"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            disabled={isPreviewMode}
                            placeholder="............................................"
                            className="flex-1 min-w-0 border-b border-dotted border-zinc-800 bg-transparent px-1 focus:outline-none text-zinc-950"
                          />
                        </div>
                        <div className="flex items-baseline">
                          <span className="font-bold mr-2 whitespace-nowrap">{t.email}</span>
                          <input
                            type="text"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isPreviewMode}
                            placeholder="............................................"
                            className="flex-1 min-w-0 border-b border-dotted border-zinc-800 bg-transparent px-1 focus:outline-none text-zinc-950"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="my-2.5 flex items-start gap-2">
                      <div className="border-2 border-zinc-950 bg-zinc-950 text-white font-black text-[11px] px-2.5 py-0.5 uppercase tracking-wider whitespace-nowrap mt-0.5">
                        {t.jobDetailBadge}
                      </div>
                      <AutoWrapTextarea
                        rows={1}
                        value={jobDetail}
                        onChange={(e) => setJobDetail(e.target.value)}
                        disabled={isPreviewMode}
                        placeholder="......................................................................................................"
                        className="flex-1 text-xs font-bold uppercase border-b border-zinc-700 px-1 text-zinc-950 leading-snug"
                      />
                    </div>

                    {/* TABLE */}
                    <div className="border-2 border-zinc-950 mt-1.5">
                      <table className="w-full text-left border-collapse text-zinc-950 table-fixed">
                        <thead>
                          <tr className="border-b-2 border-zinc-950 text-[11px] font-black bg-zinc-100">
                            {columns.map((col, cIdx) => (
                              <th key={col.id} className={`${cellPaddingClass} border-r border-zinc-950 align-top ${col.widthClass}`}>
                                <div className="flex flex-col items-center">
                                  {!isPreviewMode ? (
                                    <input
                                      type="text"
                                      value={lang === 'hi' ? col.labelHi : col.labelEn}
                                      onChange={(e) => handleRenameColumn(col.id, e.target.value)}
                                      className="w-full text-center font-black bg-transparent border-b border-dashed border-zinc-400 focus:outline-none text-zinc-950"
                                    />
                                  ) : (
                                    <span className="text-center block w-full">
                                      {lang === 'hi' ? col.labelHi : col.labelEn}
                                    </span>
                                  )}

                                  {!isPreviewMode && (
                                    <div className="no-print flex items-center gap-1 mt-1 bg-white border border-zinc-300 rounded px-1 py-0.5">
                                      <button
                                        type="button"
                                        disabled={cIdx === 0}
                                        onClick={() => handleMoveColumn(cIdx, -1)}
                                        title="Move Column Left"
                                        className="text-zinc-800 hover:text-zinc-950 disabled:opacity-25"
                                      >
                                        <ChevronLeft className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={cIdx === columns.length - 1}
                                        onClick={() => handleMoveColumn(cIdx, 1)}
                                        title="Move Column Right"
                                        className="text-zinc-800 hover:text-zinc-950 disabled:opacity-25"
                                      >
                                        <ChevronRight className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteColumn(col.id)}
                                        title="Delete Column"
                                        className="text-red-700 hover:text-red-950 ml-0.5"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </th>
                            ))}

                            {!isPreviewMode && (
                              <th className="no-print w-9 p-1 text-center bg-sky-50">
                                <button
                                  type="button"
                                  onClick={handleAddColumn}
                                  title="Add New Column"
                                  className="text-[#007185] hover:text-zinc-950 font-black"
                                >
                                  <Plus className="w-4 h-4 mx-auto" />
                                </button>
                              </th>
                            )}
                          </tr>
                        </thead>

                        <tbody>
                          {pageRows.length === 0 ? (
                            <tr>
                              <td
                                colSpan={columns.length + (!isPreviewMode ? 1 : 0)}
                                className="p-6 text-center text-xs text-zinc-500 italic"
                              >
                                {lang === 'hi'
                                  ? 'कोई पंक्ति नहीं जोड़ी गई है। नीचे "+ पंक्ति जोड़ें" पर क्लिक करें।'
                                  : 'No rows added yet. Click "+ Add Row" below to add items.'}
                              </td>
                            </tr>
                          ) : (
                            pageRows.map((row) => (
                              <tr key={row.id} className={`border-b border-zinc-950 ${rowTextClass} align-top`}>
                                {columns.map((col) => {
                                  const isAmountCol = col.key === 'amount';
                                  const isNoCol = col.key === 'no';
                                  return (
                                    <td
                                      key={col.id}
                                      className={`${cellPaddingClass} border-r border-zinc-950 ${
                                        isAmountCol ? 'text-right font-black' : isNoCol ? 'text-center font-bold' : 'text-left'
                                      }`}
                                    >
                                      {isAmountCol ? (
                                        <input
                                          type="number"
                                          step="0.01"
                                          value={row.amount}
                                          onChange={(e) => handleRowCellChange(row.id, 'amount', e.target.value)}
                                          disabled={isPreviewMode}
                                          className="w-full text-right bg-transparent focus:outline-none font-black text-zinc-950"
                                        />
                                      ) : (
                                        <AutoWrapTextarea
                                          rows={1}
                                          value={row[col.key] || ''}
                                          onChange={(e) => handleRowCellChange(row.id, col.key, e.target.value)}
                                          disabled={isPreviewMode}
                                          placeholder={
                                            col.key === 'capacity'
                                              ? '7000 Ltr.'
                                              : col.key === 'rate'
                                              ? '7 Paise/L'
                                              : ''
                                          }
                                          className={`w-full text-zinc-950 font-semibold ${rowTextClass} ${
                                            isNoCol ? 'text-center' : ''
                                          }`}
                                        />
                                      )}
                                    </td>
                                  );
                                })}

                                {!isPreviewMode && (
                                  <td className="no-print p-1 text-center bg-zinc-50">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteRow(row.id)}
                                      title="Delete Row"
                                      className="text-red-700 hover:text-red-950 p-0.5"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 mx-auto" />
                                    </button>
                                  </td>
                                )}
                              </tr>
                            ))
                          )}
                        </tbody>

                        {isLastPage && (
                          <tfoot className={`${rowTextClass} font-black text-zinc-950`}>
                            <tr className="bg-zinc-50 border-b border-zinc-950">
                              <td
                                colSpan={Math.max(1, columns.length - 1)}
                                className={`${cellPaddingClass} text-right border-r border-zinc-950 uppercase tracking-wider`}
                              >
                                {t.total}
                              </td>
                              <td className={`${cellPaddingClass} text-right border-r border-zinc-950 font-black`}>
                                {subTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              {!isPreviewMode && <td className="no-print bg-zinc-100" />}
                            </tr>

                            {gstEnabled && (
                              <>
                                <tr className="border-b border-zinc-950 bg-white">
                                  <td colSpan={Math.max(1, columns.length - 1)} className={`${cellPaddingClass} text-right border-r border-zinc-950`}>
                                    <div className="inline-flex items-center justify-end gap-1.5">
                                      <span>{t.cgst} -</span>
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={cgstPercent}
                                        onChange={(e) => setCgstPercent(e.target.value)}
                                        disabled={isPreviewMode}
                                        placeholder="0"
                                        className="w-12 text-right border-b border-zinc-800 bg-transparent px-1 font-black text-zinc-950 focus:outline-none"
                                      />
                                      <span>%</span>
                                    </div>
                                  </td>
                                  <td className={`${cellPaddingClass} text-right border-r border-zinc-950 font-bold`}>
                                    {cgstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  {!isPreviewMode && <td className="no-print bg-zinc-50" />}
                                </tr>

                                <tr className="border-b border-zinc-950 bg-white">
                                  <td colSpan={Math.max(1, columns.length - 1)} className={`${cellPaddingClass} text-right border-r border-zinc-950`}>
                                    <div className="inline-flex items-center justify-end gap-1.5">
                                      <span>{t.sgst} -</span>
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={sgstPercent}
                                        onChange={(e) => setSgstPercent(e.target.value)}
                                        disabled={isPreviewMode}
                                        placeholder="0"
                                        className="w-12 text-right border-b border-zinc-800 bg-transparent px-1 font-black text-zinc-950 focus:outline-none"
                                      />
                                      <span>%</span>
                                    </div>
                                  </td>
                                  <td className={`${cellPaddingClass} text-right border-r border-zinc-950 font-bold`}>
                                    {sgstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  {!isPreviewMode && <td className="no-print bg-zinc-50" />}
                                </tr>

                                <tr className="border-b border-zinc-950 bg-white">
                                  <td colSpan={Math.max(1, columns.length - 1)} className={`${cellPaddingClass} text-right border-r border-zinc-950`}>
                                    <div className="inline-flex items-center justify-end gap-1.5">
                                      <span>{t.igst} -</span>
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={igstPercent}
                                        onChange={(e) => setIgstPercent(e.target.value)}
                                        disabled={isPreviewMode}
                                        placeholder="0"
                                        className="w-12 text-right border-b border-zinc-800 bg-transparent px-1 font-black text-zinc-950 focus:outline-none"
                                      />
                                      <span>%</span>
                                    </div>
                                  </td>
                                  <td className={`${cellPaddingClass} text-right border-r border-zinc-950 font-bold`}>
                                    {igstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  {!isPreviewMode && <td className="no-print bg-zinc-50" />}
                                </tr>

                                <tr className="bg-zinc-100">
                                  <td colSpan={Math.max(1, columns.length - 1)} className={`${cellPaddingClass} text-right border-r border-zinc-950 uppercase tracking-wider font-black`}>
                                    {t.grandTotal}
                                  </td>
                                  <td className={`${cellPaddingClass} text-right border-r border-zinc-950 font-black`}>
                                    {grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  {!isPreviewMode && <td className="no-print bg-zinc-200" />}
                                </tr>
                              </>
                            )}
                          </tfoot>
                        )}
                      </table>
                    </div>

                    {!isPreviewMode && isLastPage && (
                      <div className="no-print flex items-center justify-between mt-2">
                        <button
                          type="button"
                          onClick={handleAddRow}
                          className="flex items-center gap-1.5 text-xs font-bold text-[#007185] bg-sky-50 px-3 py-1 rounded-lg border border-sky-300 hover:bg-sky-100 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {lang === 'hi' ? 'पंक्ति जोड़ें (Add Row)' : 'Add Row'}
                        </button>
                        <span className="text-[11px] text-slate-500">
                          Enter Capacity (e.g. 7000 Ltr.) & Rate (e.g. 7 Paise/L) to auto-compute
                        </span>
                      </div>
                    )}
                  </div>

                  {/* BOTTOM ANCHORED SECTION */}
                  <div className="flex-shrink-0">
                    {isLastPage && (
                      <>
                        <div className={`font-semibold border-t-2 border-zinc-950 text-zinc-950 ${footerSpacingClass}`}>
                          <div className="flex items-start gap-2">
                            <span className="font-bold whitespace-nowrap">{t.paymentDetails} :</span>
                            <span className="font-black border-b border-dotted border-zinc-800 flex-1 px-1 text-zinc-950 bill-wrap-field">
                              {autoAmountInWords}
                            </span>
                          </div>

                          <div className="grid grid-cols-12 gap-2 items-baseline">
                            <div className="col-span-8 flex items-baseline">
                              <span className="font-bold mr-2 whitespace-nowrap">{t.bankBranch}</span>
                              <input
                                type="text"
                                value={paymentBankBranch}
                                onChange={(e) => setPaymentBankBranch(e.target.value)}
                                disabled={isPreviewMode}
                                placeholder="...................................................................."
                                className="flex-1 min-w-0 border-b border-dotted border-zinc-800 bg-transparent px-1 focus:outline-none text-zinc-950"
                              />
                            </div>
                            <div className="col-span-4 flex items-baseline">
                              <span className="font-bold mr-2 whitespace-nowrap">{t.chequeNo}</span>
                              <input
                                type="text"
                                value={chequeNo}
                                onChange={(e) => setChequeNo(e.target.value)}
                                disabled={isPreviewMode}
                                placeholder="........................"
                                className="flex-1 min-w-0 border-b border-dotted border-zinc-800 bg-transparent px-1 focus:outline-none text-zinc-950"
                              />
                            </div>
                          </div>
                        </div>

                        {showBankDetails && (
                          <div className="mt-2 p-2 border border-zinc-950 bg-zinc-50/70 rounded text-[10.5px] text-zinc-950 space-y-1">
                            <div className="font-black uppercase tracking-wider underline text-[9.5px]">
                              {t.bankInfoHeading}
                            </div>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                              <div className="flex items-baseline gap-1">
                                <span className="font-bold whitespace-nowrap">{t.bankHolderName}:</span>
                                <input
                                  type="text"
                                  value={bankHolderName}
                                  onChange={(e) => setBankHolderName(e.target.value)}
                                  disabled={isPreviewMode}
                                  className="flex-1 min-w-0 border-b border-dotted border-zinc-700 bg-transparent font-bold focus:outline-none"
                                />
                              </div>
                              <div className="flex items-baseline gap-1">
                                <span className="font-bold whitespace-nowrap">{t.bankAccNo}:</span>
                                <input
                                  type="text"
                                  value={bankAccountNo}
                                  onChange={(e) => setBankAccountNo(e.target.value)}
                                  disabled={isPreviewMode}
                                  placeholder="Enter A/C Number"
                                  className="flex-1 min-w-0 border-b border-dotted border-zinc-700 bg-transparent font-bold focus:outline-none"
                                />
                              </div>
                              <div className="flex items-baseline gap-1">
                                <span className="font-bold whitespace-nowrap">{t.bankIfsc}:</span>
                                <input
                                  type="text"
                                  value={bankIfscCode}
                                  onChange={(e) => setBankIfscCode(e.target.value)}
                                  disabled={isPreviewMode}
                                  placeholder="Enter IFSC Code"
                                  className="flex-1 min-w-0 border-b border-dotted border-zinc-700 bg-transparent font-bold uppercase focus:outline-none"
                                />
                              </div>
                              <div className="flex items-baseline gap-1">
                                <span className="font-bold whitespace-nowrap">{t.bankBranchName}:</span>
                                <input
                                  type="text"
                                  value={bankBranchName}
                                  onChange={(e) => setBankBranchName(e.target.value)}
                                  disabled={isPreviewMode}
                                  placeholder="Branch Name"
                                  className="flex-1 min-w-0 border-b border-dotted border-zinc-700 bg-transparent font-bold focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    <div className="grid grid-cols-12 mt-3 pt-2 border-t border-zinc-400 items-end text-zinc-950">
                      <div className="col-span-5 text-xs italic font-bold pb-1">
                        {t.thankYou}
                      </div>

                      <div className="col-span-7 flex flex-col items-end text-right text-xs">
                        <p className="font-bold leading-tight">{t.forLabel}</p>
                        <p className="font-black tracking-wide uppercase text-zinc-950 leading-tight">
                          {brandLoc.title}
                        </p>

                        <div className="mt-1 flex items-center justify-end gap-2.5">
                          <span className="font-bold whitespace-nowrap">{t.execSign}</span>
                          <img
                            src={STAMP_IMAGE_DATA}
                            alt="Aadhunik Water Care Services Official Stamp"
                            className={`${stampSizeClass} object-contain select-none pointer-events-none`}
                          />
                        </div>
                      </div>
                    </div>

                    {paginatedRows.length > 1 && (
                      <div className="mt-1.5 text-center text-[10px] font-bold text-zinc-700 leading-none">
                        {pageIndex + 1}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* BOTTOM ACTION BAR */}
      <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative" ref={downloadMenuRef}>
            <button
              type="button"
              onClick={() => setShowDownloadMenu((prev) => !prev)}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 border border-slate-300 rounded-full text-xs font-bold text-slate-900 hover:bg-slate-100 transition"
            >
              <Download className="w-3.5 h-3.5 text-slate-700" />
              Download
              <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
            </button>

            {showDownloadMenu && (
              <div className="absolute left-0 bottom-full mb-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu(false);
                    handleDownloadPdf && handleDownloadPdf();
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-slate-800 hover:bg-sky-50 hover:text-[#007185] transition flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download as PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu(false);
                    handleDownloadCdr && handleDownloadCdr();
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-slate-800 hover:bg-sky-50 hover:text-[#007185] transition flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download as .cdr
                </button>
              </div>
            )}
          </div>

          <label className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 border border-slate-300 rounded-full text-xs font-bold text-slate-900 hover:bg-slate-100 transition cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-slate-700" />
            Upload Existing / Self Bill
            <input
              type="file"
              accept="image/*,.pdf,.cdr,.eps"
              onChange={handleSelfBillUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isSavingDraft}
            onClick={handleSaveDraftBill}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold border transition ${
              isSavingDraft
                ? 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
            }`}
          >
            {isSavingDraft ? 'Saving Draft...' : 'Save as Draft'}
          </button>

          <button
            type="button"
            onClick={() => setShowApprovalModal(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#007185] hover:bg-[#005a6a] text-white rounded-full text-xs font-bold shadow-[0_4px_16px_rgba(0,113,133,0.3)] transition"
          >
            <CheckCircle className="w-4 h-4" />
            Approve & Dispatch Bill
          </button>
        </div>
      </div>
    </main>
  );
}
