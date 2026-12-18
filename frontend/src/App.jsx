import React, { useState, useEffect, useId, useRef } from 'react';
import { numberToWordsEn, numberToWordsHi } from './utils/numberToWords';
import mediaAssets from './config/mediaAssets.yaml';
import { BRAND_INFO, LABELS, KANBAN_STAGES, DEFAULT_COLUMNS } from './constants/billConstants';
import { getTodayIso, formatBillNumber, computeRowAmount, paginateBillRows } from './utils/billHelpers';
import { validateEnquiryFormData, validateOwnerSiteFormData } from './utils/validation';
import Header from './components/Header';
import PublicPortal from './components/PublicPortal';
import AdminLogin from './components/AdminLogin';
import SiteProgressBoard from './components/SiteProgressBoard';
import BillErp from './components/BillErp';
import { EndTaskModal, BillApprovalModal, ToastNotification } from './components/Modals';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const todayIso = getTodayIso();

  // Admin Auth State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Bill States
  const languageSelectId = useId();
  const [lang, setLang] = useState('en');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState('');

  const [billSequence, setBillSequence] = useState(1);
  const [billNo, setBillNo] = useState(() => formatBillNumber(1));
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  });
  const [woNo, setWoNo] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [institutionAddress, setInstitutionAddress] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [jobDetail, setJobDetail] = useState('');

  const [activeBillingJobId, setActiveBillingJobId] = useState(null);
  const [uploadedBillFile, setUploadedBillFile] = useState(null);

  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [rows, setRows] = useState([]);

  const [gstEnabled, setGstEnabled] = useState(false);
  const [cgstPercent, setCgstPercent] = useState('');
  const [sgstPercent, setSgstPercent] = useState('');
  const [igstPercent, setIgstPercent] = useState('');

  const [showBankDetails, setShowBankDetails] = useState(false);
  const [bankHolderName, setBankHolderName] = useState('AADHUNIK WATER CARE SERVICES');
  const [bankAccountNo, setBankAccountNo] = useState('');
  const [bankIfscCode, setBankIfscCode] = useState('');
  const [bankBranchName, setBankBranchName] = useState('INDORE');

  const [paymentBankBranch, setPaymentBankBranch] = useState('');
  const [chequeNo, setChequeNo] = useState('');

  // Site Progress & Enquiries State
  const [pendingEnquiries, setPendingEnquiries] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [billedArchive, setBilledArchive] = useState([]);
  const [isRequestsSidebarOpen, setIsRequestsSidebarOpen] = useState(true);
  const [endTaskConfirmJob, setEndTaskConfirmJob] = useState(null);
  const [leadScheduleDates, setLeadScheduleDates] = useState({});

  const [ownerClientName, setOwnerClientName] = useState('');
  const [ownerLocation, setOwnerLocation] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerTankCountInput, setOwnerTankCountInput] = useState('1');
  const [ownerTanks, setOwnerTanks] = useState([{ type: 'RCC', size: '10,000 Ltr.', completed: false, doneToday: false }]);

  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqAddress, setEnqAddress] = useState('');
  const [enqCategory, setEnqCategory] = useState('Residential / Villa');
  const [enqTankCountInput, setEnqTankCountInput] = useState('1');
  const [enqTanks, setEnqTanks] = useState([{ type: 'PVC', size: '2,000 Ltr.', completed: false, doneToday: false }]);
  const [enqDate, setEnqDate] = useState('');
  const [enqSubmitted, setEnqSubmitted] = useState(false);
  const [enqErrors, setEnqErrors] = useState({});
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const enqSubmitLockRef = useRef(false);

  const [ownerErrors, setOwnerErrors] = useState({});
  const [isAddingSiteJob, setIsAddingSiteJob] = useState(false);
  const ownerAddLockRef = useRef(false);

  const [liveGoogleReviews, setLiveGoogleReviews] = useState([]);

  const t = LABELS[lang];
  const brandLoc = BRAND_INFO[lang];

  const subTotal = rows.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);
  const cgstAmt = gstEnabled ? Number(((subTotal * (parseFloat(cgstPercent) || 0)) / 100).toFixed(2)) : 0;
  const sgstAmt = gstEnabled ? Number(((subTotal * (parseFloat(sgstPercent) || 0)) / 100).toFixed(2)) : 0;
  const igstAmt = gstEnabled ? Number(((subTotal * (parseFloat(igstPercent) || 0)) / 100).toFixed(2)) : 0;
  const grandTotal = Number((subTotal + cgstAmt + sgstAmt + igstAmt).toFixed(2));
  const effectivePayableTotal = gstEnabled ? grandTotal : subTotal;
  const autoAmountInWords = lang === 'hi'
    ? numberToWordsHi(effectivePayableTotal)
    : numberToWordsEn(effectivePayableTotal);

  const paginatedRows = paginateBillRows(rows, showBankDetails, gstEnabled);

  const triggerToast = (msg) => {
    setShowSuccessToast(msg);
    setTimeout(() => setShowSuccessToast(''), 4500);
  };

  const loadAdminDataFromDb = async () => {
    try {
      const [enqRes, jobsRes, nextBillRes] = await Promise.all([
        fetch('/api/enquiries/pending'),
        fetch('/api/jobs'),
        fetch('/api/bills/next-number'),
      ]);
      if (enqRes.ok) {
        const enqData = await enqRes.json();
        setPendingEnquiries(
          enqData.map((e) => ({
            ...e,
            tanks: e.tanksJson ? JSON.parse(e.tanksJson) : [{ type: 'Tank', size: 'Standard', completed: false, doneToday: false }],
          }))
        );
      }
      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        const activeJobs = [];
        const archived = [];
        jobsData.forEach((j) => {
          const parsed = {
            ...j,
            tanks: j.tanksJson ? JSON.parse(j.tanksJson) : Array.from({ length: j.totalTanks || 1 }, (_, i) => ({
              type: `Tank #${i + 1}`,
              size: 'Standard',
              completed: i < (j.completedTanks || 0),
              doneToday: false,
            })),
          };
          if (j.stage === 'Billed' || j.stage === 'Ended') archived.push(parsed);
          else activeJobs.push(parsed);
        });
        setJobs(activeJobs);
        setBilledArchive(archived);
      }
      if (nextBillRes.ok) {
        const data = await nextBillRes.json();
        if (data.nextBillNumber) setBillNo(data.nextBillNumber);
      }
    } catch (_) {}
  };

  useEffect(() => {
    if (isAdminAuthenticated) loadAdminDataFromDb();
  }, [isAdminAuthenticated]);

  useEffect(() => {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/png';
    link.href = mediaAssets.media_assets.aadhunik_logo;
  }, []);

  useEffect(() => {
    const starMap = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
    fetch('/api/reviews')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.reviews) && data.reviews.length > 0) {
          const formatted = data.reviews
            .map((r) => {
              const numericRating = starMap[r.starRating] || Number(r.starRating) || 5;
              return {
                name: r.reviewer?.displayName || 'Google Customer',
                entity: 'Google Verified Review',
                rating: `${numericRating}.0 ★`,
                date: r.createTime
                  ? new Date(r.createTime).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
                  : 'Verified',
                text: r.comment || 'Great service by Aadhunik Water Care Services!',
              };
            })
            .filter((r) => parseFloat(r.rating) >= 4.0);
          if (formatted.length > 0) setLiveGoogleReviews(formatted);
        }
      })
      .catch(() => {});
  }, []);

  const handleTankCountInputChange = (rawVal, setInputStr, currentList, setTanksList, defaultType) => {
    setInputStr(rawVal);
    if (rawVal === '') return;
    const parsed = parseInt(rawVal, 10);
    if (isNaN(parsed) || parsed < 1) return;
    const clamped = Math.min(50, parsed);
    const next = [...currentList];
    while (next.length < clamped) next.push({ type: defaultType, size: '', completed: false, doneToday: false });
    setTanksList(next.slice(0, clamped));
  };

  const handleTankCountInputBlur = (rawVal, setInputStr, currentList, setTanksList, defaultType) => {
    const parsed = parseInt(rawVal, 10);
    const validCount = isNaN(parsed) || parsed < 1 ? 1 : Math.min(50, parsed);
    setInputStr(String(validCount));
    const next = [...currentList];
    while (next.length < validCount) next.push({ type: defaultType, size: '', completed: false, doneToday: false });
    setTanksList(next.slice(0, validCount));
  };

  const updateTankField = (list, setter, idx, field, value) => {
    setter(list.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (enqSubmitLockRef.current || isSubmittingEnquiry) return;

    const errs = validateEnquiryFormData({
      enqName, enqPhone, enqEmail, enqAddress, enqTankCountInput, enqDate, todayIso, enqTanks,
    });
    setEnqErrors(errs);
    if (Object.keys(errs).length > 0) {
      triggerToast('Please fix the highlighted errors in the enquiry form.');
      return;
    }

    enqSubmitLockRef.current = true;
    setIsSubmittingEnquiry(true);
    try {
      const cleanTanks = enqTanks.map((tk) => ({ type: tk.type, size: tk.size.trim(), completed: false, doneToday: false }));
      const digits = enqPhone.replace(/[^0-9]/g, '');
      const normalizedPhone = digits.length > 10 ? digits.slice(-10) : digits;
      const submissionToken = `ENQ-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const payload = {
        submissionToken,
        fullName: enqName.trim(),
        phone: normalizedPhone,
        email: enqEmail.trim(),
        address: enqAddress.trim(),
        propertyCategory: enqCategory,
        tanksJson: JSON.stringify(cleanTanks),
        totalTanks: cleanTanks.length,
        preferredDate: enqDate || 'Flexible',
        status: 'PENDING',
      };

      let savedRecord = { ...payload, id: Date.now(), tanks: cleanTanks };
      try {
        const res = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const dbSaved = await res.json();
          savedRecord = { ...dbSaved, tanks: cleanTanks };
        } else {
          const errData = await res.json().catch(() => ({}));
          triggerToast(errData.message || 'Validation failed on server. Please check your inputs.');
          return;
        }
      } catch (_) {}

      setPendingEnquiries((prev) => (prev.some((item) => item.submissionToken === submissionToken) ? prev : [savedRecord, ...prev]));

      const tankSummary = cleanTanks.map((tk, idx) => `Tank ${idx + 1}: ${tk.type} (${tk.size})`).join(', ');
      const waText = encodeURIComponent(
        `New Tank Cleaning Enquiry - Aadhunik Water Care\nName: ${payload.fullName}\nPhone: ${payload.phone}\nAddress: ${payload.address}\nProperty: ${payload.propertyCategory}\nTotal Tanks: ${payload.totalTanks}\nDetails: ${tankSummary}\nPreferred Date: ${payload.preferredDate}`
      );
      window.open(`https://wa.me/919993096959?text=${waText}`, '_blank', 'noopener,noreferrer');

      setEnqSubmitted(true);
      setEnqErrors({});
      setEnqName('');
      setEnqPhone('');
      setEnqEmail('');
      setEnqAddress('');
      setEnqDate('');
      setEnqTankCountInput('1');
      setEnqTanks([{ type: 'PVC', size: '2,000 Ltr.', completed: false, doneToday: false }]);
      triggerToast('Enquiry submitted once and sent to WhatsApp!');
    } finally {
      setIsSubmittingEnquiry(false);
      enqSubmitLockRef.current = false;
    }
  };

  const handleApproveEnquiry = async (enq) => {
    const tanksList = enq.tanks || (enq.tanksJson ? JSON.parse(enq.tanksJson) : []);
    let createdJob = {
      id: Date.now(),
      clientName: enq.fullName,
      location: enq.address || enq.propertyCategory,
      phone: enq.phone,
      email: enq.email,
      tanks: tanksList,
      tanksJson: JSON.stringify(tanksList),
      totalTanks: tanksList.length || enq.totalTanks || 1,
      completedTanks: 0,
      completedToday: 0,
      stage: 'Lead Received',
      scheduledDate: enq.preferredDate && enq.preferredDate !== 'Flexible' ? enq.preferredDate : '',
    };

    try {
      const res = await fetch(`/api/enquiries/${enq.id}/approve`, { method: 'POST' });
      if (res.ok) {
        const dbJob = await res.json();
        createdJob = { ...dbJob, tanks: tanksList };
      }
    } catch (_) {}

    setPendingEnquiries((prev) => prev.filter((item) => item.id !== enq.id));
    setJobs((prev) => [...prev, createdJob]);
    triggerToast(`Approved "${enq.fullName}" -> Moved to Lead Received.`);
  };

  const handleRejectEnquiry = async (enq) => {
    try { await fetch(`/api/enquiries/${enq.id}`, { method: 'DELETE' }); } catch (_) {}
    setPendingEnquiries((prev) => prev.filter((item) => item.id !== enq.id));
    triggerToast(`Rejected and deleted request from "${enq.fullName}".`);
  };

  const handleOwnerAddJob = async (e) => {
    e.preventDefault();
    if (ownerAddLockRef.current || isAddingSiteJob) return;

    const errs = validateOwnerSiteFormData({
      ownerClientName, ownerLocation, ownerPhone, ownerTankCountInput, ownerTanks,
    });
    setOwnerErrors(errs);
    if (Object.keys(errs).length > 0) {
      triggerToast('Please fix the validation errors before adding the site.');
      return;
    }

    ownerAddLockRef.current = true;
    setIsAddingSiteJob(true);
    try {
      const cleanTanks = ownerTanks.map((tk) => ({ type: tk.type, size: tk.size.trim(), completed: false, doneToday: false }));
      const digits = ownerPhone.replace(/[^0-9]/g, '');
      const normalizedPhone = digits.length > 10 ? digits.slice(-10) : digits;

      const newJobPayload = {
        clientName: ownerClientName.trim(),
        location: ownerLocation.trim(),
        phone: normalizedPhone,
        tanksJson: JSON.stringify(cleanTanks),
        totalTanks: cleanTanks.length,
        completedTanks: 0,
        completedToday: 0,
        stage: 'Lead Received',
        scheduledDate: '',
      };

      let savedJob = { ...newJobPayload, id: Date.now(), tanks: cleanTanks };
      try {
        const res = await fetch('/api/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newJobPayload),
        });
        if (res.ok) {
          const dbJob = await res.json();
          savedJob = { ...dbJob, tanks: cleanTanks };
        } else {
          const errData = await res.json().catch(() => ({}));
          triggerToast(errData.message || 'Server validation failed for site job.');
          return;
        }
      } catch (_) {}

      setJobs((prev) => [...prev, savedJob]);
      setOwnerErrors({});
      setOwnerClientName('');
      setOwnerLocation('');
      setOwnerPhone('');
      setOwnerTankCountInput('1');
      setOwnerTanks([{ type: 'RCC', size: '10,000 Ltr.', completed: false, doneToday: false }]);
      triggerToast(`Added "${savedJob.clientName}" (${savedJob.totalTanks} tanks) to Lead Received.`);
    } finally {
      setIsAddingSiteJob(false);
      ownerAddLockRef.current = false;
    }
  };

  const handleScheduleLeadWithDate = async (job) => {
    const chosenDate = leadScheduleDates[job.id] || job.scheduledDate;
    if (!chosenDate) { triggerToast('Please select a schedule date first.'); return; }
    if (chosenDate < todayIso) { triggerToast('Cannot schedule a past date. Please pick today or a future date.'); return; }

    const updatedJob = { ...job, stage: 'Task Scheduled', scheduledDate: chosenDate };
    setJobs((prev) => prev.map((j) => (j.id === job.id ? updatedJob : j)));
    try {
      await fetch(`/api/jobs/${job.id}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'Task Scheduled', scheduledDate: chosenDate }),
      });
    } catch (_) {}
    triggerToast(`Scheduled "${job.clientName}" for ${chosenDate} -> Moved to Task Scheduled.`);
  };

  const handleUpdateScheduledDate = async (job, newDate) => {
    if (newDate && newDate < todayIso) { triggerToast('Cannot set a past date. Please select today or a future date.'); return; }
    const updatedJob = { ...job, scheduledDate: newDate };
    setJobs((prev) => prev.map((j) => (j.id === job.id ? updatedJob : j)));
    try {
      await fetch(`/api/jobs/${job.id}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduledDate: newDate }),
      });
    } catch (_) {}
    triggerToast(`Updated scheduled date for "${job.clientName}" to ${newDate}.`);
  };

  const handleToggleTankCompletion = async (job, tankIndex) => {
    const updatedTanks = job.tanks.map((tk, idx) => {
      if (idx !== tankIndex) return tk;
      const nowCompleted = !tk.completed;
      return { ...tk, completed: nowCompleted, doneToday: nowCompleted };
    });

    const completedCount = updatedTanks.filter((tk) => tk.completed).length;
    const doneTodayCount = updatedTanks.filter((tk) => tk.doneToday).length;
    const allDone = completedCount === job.totalTanks;

    let nextStage = job.stage;
    if (allDone) nextStage = 'Completed';
    else if (completedCount > 0 && (job.stage === 'Lead Received' || job.stage === 'Task Scheduled')) nextStage = 'In Progress';
    else if (!allDone && job.stage === 'Completed') nextStage = 'In Progress';

    const updatedJob = {
      ...job,
      tanks: updatedTanks,
      tanksJson: JSON.stringify(updatedTanks),
      completedTanks: completedCount,
      completedToday: doneTodayCount,
      stage: nextStage,
    };

    setJobs((prev) => prev.map((j) => (j.id === job.id ? updatedJob : j)));
    try {
      await fetch(`/api/jobs/${job.id}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tanksJson: updatedJob.tanksJson,
          completedTanks: completedCount,
          completedToday: doneTodayCount,
          stage: nextStage,
        }),
      });
    } catch (_) {}
  };

  const handleMoveJobStage = async (job, direction) => {
    const idx = KANBAN_STAGES.indexOf(job.stage);
    const nextIdx = Math.max(0, Math.min(KANBAN_STAGES.length - 1, idx + direction));
    const nextStage = KANBAN_STAGES[nextIdx];

    if (nextStage === 'Completed' && job.completedTanks < job.totalTanks) {
      triggerToast(`Complete all ${job.totalTanks} tanks first (${job.totalTanks - job.completedTanks} remaining).`);
      return;
    }

    setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, stage: nextStage } : j)));
    try {
      await fetch(`/api/jobs/${job.id}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: nextStage }),
      });
    } catch (_) {}
  };

  const confirmEndTaskWithoutBill = async () => {
    if (!endTaskConfirmJob) return;
    const job = endTaskConfirmJob;
    try { await fetch(`/api/jobs/${job.id}/end-task`, { method: 'POST' }); } catch (_) {}

    setJobs((prev) => prev.filter((j) => j.id !== job.id));
    setBilledArchive((prev) => [{ ...job, stage: 'Ended', billSourceType: 'ENDED_WITHOUT_BILL' }, ...prev]);
    setEndTaskConfirmJob(null);
    triggerToast(`Task "${job.clientName}" ended and removed from Completed section.`);
  };

  const handleGenerateBillFromJob = async (job) => {
    if (job.completedTanks < job.totalTanks) {
      triggerToast(`Complete all ${job.totalTanks} tanks before generating final bill.`);
      return;
    }

    setUploadedBillFile(null);
    setIsPreviewMode(false);
    setWoNo('');
    setPaymentBankBranch('');
    setChequeNo('');
    setGstEnabled(false);
    setCgstPercent('');
    setSgstPercent('');
    setIgstPercent('');
    setColumns(DEFAULT_COLUMNS);
    setDate(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }));

    try {
      const res = await fetch('/api/bills/next-number');
      if (res.ok) {
        const data = await res.json();
        if (data.nextBillNumber) setBillNo(data.nextBillNumber);
      }
    } catch (_) {
      setBillNo(formatBillNumber(billSequence));
    }

    setActiveBillingJobId(job.id);
    setInstitutionName(job.clientName.toUpperCase());
    setInstitutionAddress((job.location || '').toUpperCase());
    setMobile(job.phone || '');
    setEmail(job.email || '');
    setJobDetail(`WATER TANK SANITATION & PURIFICATION (${job.totalTanks} TANKS)`.toUpperCase());
    setRows(job.tanks.map((tk, idx) => ({
      id: Date.now() + idx,
      no: String(idx + 1),
      location: job.location || '',
      tankType: tk.type,
      qnt: '1',
      capacity: tk.size,
      rate: '',
      amount: 0,
    })));
    setActiveTab('bill');
  };

  // Bill table handlers
  const handleMoveColumn = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= columns.length) return;
    const copy = [...columns];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setColumns(copy);
  };

  const handleRenameColumn = (colId, newLabel) => {
    setColumns(columns.map((c) => (c.id !== colId ? c : lang === 'hi' ? { ...c, labelHi: newLabel } : { ...c, labelEn: newLabel })));
  };

  const handleDeleteColumn = (colId) => {
    if (columns.length <= 1) { triggerToast('At least one column must remain in the table.'); return; }
    setColumns(columns.filter((c) => c.id !== colId));
  };

  const handleAddColumn = () => {
    const name = prompt(lang === 'hi' ? 'नये कॉलम का नाम लिखें:' : 'Enter New Column Name:');
    if (!name || !name.trim()) return;
    const key = `custom_${Date.now()}`;
    setColumns([...columns, { id: key, key, labelEn: name.trim(), labelHi: name.trim(), widthClass: 'w-24 text-center' }]);
  };

  const handleAddRow = () => {
    const newRow = { id: Date.now() + Math.random(), no: String(rows.length + 1), location: '', tankType: '', qnt: '1', capacity: '', rate: '', amount: 0 };
    columns.forEach((c) => { if (!(c.key in newRow)) newRow[c.key] = ''; });
    setRows([...rows, newRow]);
  };

  const handleRowCellChange = (rowId, key, val) => {
    setRows(rows.map((r) => {
      if (r.id !== rowId) return r;
      const updated = { ...r, [key]: val };
      if (key === 'qnt' || key === 'capacity' || key === 'rate') updated.amount = computeRowAmount(updated);
      return updated;
    }));
  };

  const handleDeleteRow = (rowId) => {
    setRows(rows.filter((r) => r.id !== rowId).map((r, idx) => ({ ...r, no: String(idx + 1) })));
  };

  const handleSelfBillUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedBillFile({ name: file.name, url: URL.createObjectURL(file), isImage: file.type.startsWith('image/') });
    triggerToast(`Loaded self-uploaded bill: ${file.name}.`);
  };

  const handleResetToDefaultBill = () => {
    if (uploadedBillFile?.url) URL.revokeObjectURL(uploadedBillFile.url);
    setUploadedBillFile(null);
    triggerToast('Switched back to system-generated Aadhunik bill format.');
  };

  const handleApproveBill = async () => {
    const sourceType = uploadedBillFile ? 'SELF_CREATED_BILL' : 'SYSTEM_GENERATED';
    try {
      const url = activeBillingJobId ? `/api/bills?jobId=${activeBillingJobId}` : '/api/bills';
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          billNumber: billNo,
          billDate: date,
          workOrderNumber: woNo,
          institutionName: institutionName || 'CLIENT',
          institutionAddress,
          clientMobile: mobile,
          clientEmail: email,
          jobDetail,
          subTotal,
          gstEnabled,
          cgstPercent: parseFloat(cgstPercent) || 0,
          cgstAmount: cgstAmt,
          sgstPercent: parseFloat(sgstPercent) || 0,
          sgstAmount: sgstAmt,
          igstPercent: parseFloat(igstPercent) || 0,
          igstAmount: igstAmt,
          grandTotal: effectivePayableTotal,
          amountInWords: autoAmountInWords,
          language: lang,
          billSourceType: sourceType,
          status: 'APPROVED',
          bankDetailsJson: showBankDetails ? JSON.stringify({ bankHolderName, bankAccountNo, bankIfscCode, bankBranchName }) : null,
          paymentBankBranch,
          chequeNo,
          lineItemsJson: JSON.stringify(rows),
          columnsJson: JSON.stringify(columns),
        }),
      });
    } catch (_) {}

    if (activeBillingJobId) {
      const targetJob = jobs.find((j) => j.id === activeBillingJobId);
      setJobs((prev) => prev.filter((j) => j.id !== activeBillingJobId));
      if (targetJob) {
        setBilledArchive((prev) => [{ ...targetJob, stage: 'Billed', billSourceType: sourceType, billNumberRef: billNo }, ...prev]);
      }
      setActiveBillingJobId(null);
    }

    const nextSeq = billSequence + 1;
    setBillSequence(nextSeq);
    setBillNo(formatBillNumber(nextSeq));
    setShowApprovalModal(false);
    triggerToast(`Bill Approved (${sourceType === 'SELF_CREATED_BILL' ? 'Self Created Bill' : 'System Generated'}) & removed from Completed tasks!`);
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      if (res.ok) { setIsAdminAuthenticated(true); return; }
    } catch (_) {}
    if (loginUser === 'admin' && loginPass === 'aadhunik@2026') setIsAdminAuthenticated(true);
    else setLoginError('Invalid credentials. Use admin / aadhunik@2026');
  };

  return (
    <div className="min-h-screen bg-white text-zinc-950 font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingEnquiriesCount={pendingEnquiries.length}
        isAdminAuthenticated={isAdminAuthenticated}
        onLogout={() => setIsAdminAuthenticated(false)}
      />

      {activeTab === 'home' && (
        <PublicPortal
          liveGoogleReviews={liveGoogleReviews}
          todayIso={todayIso}
          enqName={enqName} setEnqName={setEnqName}
          enqPhone={enqPhone} setEnqPhone={setEnqPhone}
          enqEmail={enqEmail} setEnqEmail={setEnqEmail}
          enqAddress={enqAddress} setEnqAddress={setEnqAddress}
          enqCategory={enqCategory} setEnqCategory={setEnqCategory}
          enqTankCountInput={enqTankCountInput} setEnqTankCountInput={setEnqTankCountInput}
          enqTanks={enqTanks} setEnqTanks={setEnqTanks}
          enqDate={enqDate} setEnqDate={setEnqDate}
          enqSubmitted={enqSubmitted} setEnqSubmitted={setEnqSubmitted}
          enqErrors={enqErrors} setEnqErrors={setEnqErrors}
          isSubmittingEnquiry={isSubmittingEnquiry}
          handleEnquirySubmit={handleEnquirySubmit}
          handleTankCountInputChange={handleTankCountInputChange}
          handleTankCountInputBlur={handleTankCountInputBlur}
          updateTankField={updateTankField}
        />
      )}

      {(activeTab === 'bill' || activeTab === 'kanban') && !isAdminAuthenticated && (
        <AdminLogin
          loginUser={loginUser} setLoginUser={setLoginUser}
          loginPass={loginPass} setLoginPass={setLoginPass}
          loginError={loginError}
          handleAdminLogin={handleAdminLogin}
        />
      )}

      {activeTab === 'kanban' && isAdminAuthenticated && (
        <SiteProgressBoard
          todayIso={todayIso}
          pendingEnquiries={pendingEnquiries}
          isRequestsSidebarOpen={isRequestsSidebarOpen}
          setIsRequestsSidebarOpen={setIsRequestsSidebarOpen}
          handleApproveEnquiry={handleApproveEnquiry}
          handleRejectEnquiry={handleRejectEnquiry}
          ownerClientName={ownerClientName} setOwnerClientName={setOwnerClientName}
          ownerLocation={ownerLocation} setOwnerLocation={setOwnerLocation}
          ownerPhone={ownerPhone} setOwnerPhone={setOwnerPhone}
          ownerTankCountInput={ownerTankCountInput} setOwnerTankCountInput={setOwnerTankCountInput}
          ownerTanks={ownerTanks} setOwnerTanks={setOwnerTanks}
          ownerErrors={ownerErrors} setOwnerErrors={setOwnerErrors}
          isAddingSiteJob={isAddingSiteJob}
          handleOwnerAddJob={handleOwnerAddJob}
          handleTankCountInputChange={handleTankCountInputChange}
          handleTankCountInputBlur={handleTankCountInputBlur}
          updateTankField={updateTankField}
          jobs={jobs}
          leadScheduleDates={leadScheduleDates}
          setLeadScheduleDates={setLeadScheduleDates}
          handleScheduleLeadWithDate={handleScheduleLeadWithDate}
          handleUpdateScheduledDate={handleUpdateScheduledDate}
          handleToggleTankCompletion={handleToggleTankCompletion}
          handleMoveJobStage={handleMoveJobStage}
          handleGenerateBillFromJob={handleGenerateBillFromJob}
          setEndTaskConfirmJob={setEndTaskConfirmJob}
          billedArchive={billedArchive}
        />
      )}

      {activeTab === 'bill' && isAdminAuthenticated && (
        <BillErp
          languageSelectId={languageSelectId}
          lang={lang} setLang={setLang}
          t={t}
          brandLoc={brandLoc}
          gstEnabled={gstEnabled} setGstEnabled={setGstEnabled}
          showBankDetails={showBankDetails} setShowBankDetails={setShowBankDetails}
          uploadedBillFile={uploadedBillFile}
          handleResetToDefaultBill={handleResetToDefaultBill}
          isPreviewMode={isPreviewMode} setIsPreviewMode={setIsPreviewMode}
          activeBillingJobId={activeBillingJobId} setActiveBillingJobId={setActiveBillingJobId}
          paginatedRows={paginatedRows}
          billNo={billNo} setBillNo={setBillNo}
          date={date} setDate={setDate}
          woNo={woNo} setWoNo={setWoNo}
          institutionName={institutionName} setInstitutionName={setInstitutionName}
          institutionAddress={institutionAddress} setInstitutionAddress={setInstitutionAddress}
          mobile={mobile} setMobile={setMobile}
          email={email} setEmail={setEmail}
          jobDetail={jobDetail} setJobDetail={setJobDetail}
          columns={columns}
          handleRenameColumn={handleRenameColumn}
          handleMoveColumn={handleMoveColumn}
          handleDeleteColumn={handleDeleteColumn}
          handleAddColumn={handleAddColumn}
          handleRowCellChange={handleRowCellChange}
          handleDeleteRow={handleDeleteRow}
          handleAddRow={handleAddRow}
          subTotal={subTotal}
          cgstPercent={cgstPercent} setCgstPercent={setCgstPercent} cgstAmt={cgstAmt}
          sgstPercent={sgstPercent} setSgstPercent={setSgstPercent} sgstAmt={sgstAmt}
          igstPercent={igstPercent} setIgstPercent={setIgstPercent} igstAmt={igstAmt}
          grandTotal={grandTotal}
          autoAmountInWords={autoAmountInWords}
          paymentBankBranch={paymentBankBranch} setPaymentBankBranch={setPaymentBankBranch}
          chequeNo={chequeNo} setChequeNo={setChequeNo}
          bankHolderName={bankHolderName} setBankHolderName={setBankHolderName}
          bankAccountNo={bankAccountNo} setBankAccountNo={setBankAccountNo}
          bankIfscCode={bankIfscCode} setBankIfscCode={setBankIfscCode}
          bankBranchName={bankBranchName} setBankBranchName={setBankBranchName}
          handleSelfBillUpload={handleSelfBillUpload}
          setShowApprovalModal={setShowApprovalModal}
          triggerToast={triggerToast}
        />
      )}

      <EndTaskModal
        job={endTaskConfirmJob}
        onCancel={() => setEndTaskConfirmJob(null)}
        onConfirm={confirmEndTaskWithoutBill}
      />

      <BillApprovalModal
        show={showApprovalModal}
        uploadedBillFile={uploadedBillFile}
        onCancel={() => setShowApprovalModal(false)}
        onApprove={handleApproveBill}
      />

      <ToastNotification message={showSuccessToast} />
    </div>
  );
}
