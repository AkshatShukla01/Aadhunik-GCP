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
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { EndTaskModal, BillApprovalModal, DeleteDraftModal, ToastNotification } from './components/Modals';
import { apiUrl } from './config/api';

export default function App() {
  const [isAdminRoute] = useState(
    () => window.location.pathname.startsWith('/admin')
  );
  const [activeTab, setActiveTab] = useState(
    () => (window.location.pathname.startsWith('/admin') ? 'kanban' : 'home')
  );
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
  const [recentBills, setRecentBills] = useState([]);
  const [editingBillId, setEditingBillId] = useState(null);
  const [deleteDraftConfirmBill, setDeleteDraftConfirmBill] = useState(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isDispatchingBill, setIsDispatchingBill] = useState(false);
  const approveLockRef = useRef(false);
  const [isRequestsSidebarOpen, setIsRequestsSidebarOpen] = useState(true);
  const [endTaskConfirmJob, setEndTaskConfirmJob] = useState(null);
  const [leadScheduleDates, setLeadScheduleDates] = useState({});

  const [ownerClientName, setOwnerClientName] = useState('');
  const [ownerLocation, setOwnerLocation] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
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
      const [enqRes, jobsRes, nextBillRes, recentBillsRes] = await Promise.all([
        fetch(apiUrl('/api/enquiries/pending')),
        fetch(apiUrl('/api/jobs')),
        fetch(apiUrl('/api/bills/next-number')),
        fetch(apiUrl('/api/bills/recent')),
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
      if (recentBillsRes && recentBillsRes.ok) {
        const recentData = await recentBillsRes.json();
        if (Array.isArray(recentData)) setRecentBills(recentData);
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
    fetch(apiUrl('/api/reviews'))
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
        const res = await fetch(apiUrl('/api/enquiries'), {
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
      const res = await fetch(apiUrl(`/api/enquiries/${enq.id}/approve`), { method: 'POST' });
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
    try { await fetch(apiUrl(`/api/enquiries/${enq.id}`), { method: 'DELETE' }); } catch (_) {}
    setPendingEnquiries((prev) => prev.filter((item) => item.id !== enq.id));
    triggerToast(`Rejected and deleted request from "${enq.fullName}".`);
  };

  const handleOwnerAddJob = async (e) => {
    e.preventDefault();
    if (ownerAddLockRef.current || isAddingSiteJob) return;

    const errs = validateOwnerSiteFormData({
      ownerClientName, ownerLocation, ownerPhone, ownerEmail, ownerTankCountInput, ownerTanks,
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
        email: ownerEmail.trim(),
        tanksJson: JSON.stringify(cleanTanks),
        totalTanks: cleanTanks.length,
        completedTanks: 0,
        completedToday: 0,
        stage: 'Lead Received',
        scheduledDate: '',
      };

      let savedJob = { ...newJobPayload, id: Date.now(), tanks: cleanTanks };
      try {
        const res = await fetch(apiUrl('/api/jobs'), {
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
      setOwnerEmail('');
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
      await fetch(apiUrl(`/api/jobs/${job.id}/progress`), {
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
      await fetch(apiUrl(`/api/jobs/${job.id}/progress`), {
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
      await fetch(apiUrl(`/api/jobs/${job.id}/progress`), {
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
      await fetch(apiUrl(`/api/jobs/${job.id}/progress`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: nextStage }),
      });
    } catch (_) {}
  };

  const confirmEndTaskWithoutBill = async () => {
    if (!endTaskConfirmJob) return;
    const job = endTaskConfirmJob;

    // 1. Find any DRAFT bill linked to this job (by billNumberRef or clientName)
    const matchingDrafts = recentBills.filter((b) => {
      const isDraft = String(b.status || '').toUpperCase() === 'DRAFT';
      if (!isDraft) return false;
      const matchesBillRef = job.billNumberRef && b.billNumber === job.billNumberRef;
      const matchesClient =
        b.institutionName &&
        job.clientName &&
        b.institutionName.trim().toUpperCase() === job.clientName.trim().toUpperCase();
      return matchesBillRef || matchesClient;
    });

    // 2. End the task in the backend
    try {
      await fetch(apiUrl(`/api/jobs/${job.id}/end-task`), { method: 'POST' });
    } catch (_) {}

    // 3. Delete matching DRAFT bill(s) from the DB so backend renumbers remaining drafts
    for (const draft of matchingDrafts) {
      if (draft.id) {
        try {
          await fetch(apiUrl(`/api/bills/${draft.id}`), { method: 'DELETE' });
        } catch (_) {}
      }
      if (editingBillId === draft.id) {
        setEditingBillId(null);
      }
    }

    // 4. Update jobs and archive state
    setJobs((prev) => prev.filter((j) => j.id !== job.id));
    setBilledArchive((prev) => [
      { ...job, stage: 'Ended', billSourceType: 'ENDED_WITHOUT_BILL' },
      ...prev,
    ]);

    // 5. Refresh recentBills & next billNo if any draft was deleted
    if (matchingDrafts.length > 0) {
      try {
        const [recentRes, nextRes] = await Promise.all([
          fetch(apiUrl('/api/bills/recent')),
          fetch(apiUrl('/api/bills/next-number')),
        ]);
        if (recentRes.ok) {
          const recentData = await recentRes.json();
          if (Array.isArray(recentData)) setRecentBills(recentData);
        }
        if (nextRes.ok) {
          const nextData = await nextRes.json();
          if (nextData.nextBillNumber) setBillNo(nextData.nextBillNumber);
        }
      } catch (_) {
        const deletedIds = new Set(matchingDrafts.map((d) => d.id));
        setRecentBills((prev) => prev.filter((b) => !deletedIds.has(b.id)));
      }
    }

    setEndTaskConfirmJob(null);
    triggerToast(
      matchingDrafts.length > 0
        ? `Task "${job.clientName}" ended and its draft bill was removed.`
        : `Task "${job.clientName}" ended and removed from Completed section.`
    );
  };

  const handleGenerateBillFromJob = async (job) => {
      if (job.completedTanks < job.totalTanks) {
        triggerToast(`Complete all ${job.totalTanks} tanks before generating final bill.`);
        return;
      }

      // 1. Check if a DRAFT bill already exists for this task/client (in recentBills or job.billNumberRef)
      const existingDraft = recentBills.find((b) => {
        const isDraft = String(b.status || '').toUpperCase() === 'DRAFT';
        if (!isDraft) return false;
        const matchesBillRef = job.billNumberRef && b.billNumber === job.billNumberRef;
        const matchesClient =
          b.institutionName &&
          job.clientName &&
          b.institutionName.trim().toUpperCase() === job.clientName.trim().toUpperCase();
        return matchesBillRef || matchesClient;
      });

      if (existingDraft) {
        setActiveBillingJobId(job.id);
        await handleEditSavedBill(existingDraft);
        triggerToast(`Opened saved Draft Bill #${existingDraft.billNumber} for ${job.clientName}.`);
        return;
      }

      // 2. No draft exists -> initialize fresh bill for this new task
      setEditingBillId(null);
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

      // Keep existing billNo if the task already had a billNumberRef assigned
      if (job.billNumberRef) {
        setBillNo(job.billNumberRef);
      } else {
        try {
          const res = await fetch(apiUrl('/api/bills/next-number'));
          if (res.ok) {
            const data = await res.json();
            if (data.nextBillNumber) setBillNo(data.nextBillNumber);
          }
        } catch (_) {
          // Keep current billNo without incrementing on Generate Bill click
        }
      }

      setActiveBillingJobId(job.id);
      setInstitutionName(job.clientName.toUpperCase());
      setInstitutionAddress((job.location || '').toUpperCase());
      setMobile(job.phone || '');
      setEmail(job.email || '');
      setJobDetail(`WATER TANK SANITATION & PURIFICATION (${job.totalTanks} TANKS)`.toUpperCase());
      setRows(
        job.tanks.map((tk, idx) => ({
          id: Date.now() + idx,
          no: String(idx + 1),
          location: job.location || '',
          tankType: tk.type,
          qnt: '1',
          capacity: tk.size,
          rate: '',
          amount: 0,
        }))
      );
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

  const sanitizeFilePart = (str, fallback) => {
    const clean = String(str || '').trim().replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '_');
    return clean || fallback;
  };

  const getPrefixedFilename = (ext) => {
    const namePart = sanitizeFilePart(institutionName, 'Client');
    const billPart = sanitizeFilePart(billNo, 'bill');
    return `${namePart}_${billPart}.${ext}`;
  };

  const triggerBlobDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const buildCurrentBillPayload = (statusVal = 'DRAFT') => {
    const sourceType = uploadedBillFile ? 'SELF_CREATED_BILL' : 'SYSTEM_GENERATED';
    return {
      ...(editingBillId ? { id: editingBillId } : {}),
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
      status: statusVal,
      bankDetailsJson: showBankDetails ? JSON.stringify({ bankHolderName, bankAccountNo, bankIfscCode, bankBranchName }) : null,
      paymentBankBranch,
      chequeNo,
      lineItemsJson: JSON.stringify(rows),
      columnsJson: JSON.stringify(columns),
    };
  };

  const captureExactA4Pdf = async () => {
    const sheets = Array.from(document.querySelectorAll('.a4-sheet'));
    if (sheets.length === 0) return null;

    const noPrintEls = Array.from(document.querySelectorAll('.a4-sheet .no-print'));
    const prevDisplays = noPrintEls.map((el) => el.style.display);
    noPrintEls.forEach((el) => { el.style.display = 'none'; });

    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      for (let i = 0; i < sheets.length; i++) {
        const canvas = await html2canvas(sheets[i], {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          logging: false,
        });
        const imgData = canvas.toDataURL('image/png');
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
      }
      return {
        pdfBlob: pdf.output('blob'),
        pdfBase64: pdf.output('datauristring'),
      };
    } catch (_) {
      return null;
    } finally {
      noPrintEls.forEach((el, idx) => { el.style.display = prevDisplays[idx]; });
    }
  };

  const handleDownloadCdr = async () => {
    const filename = getPrefixedFilename('cdr');
    try {
      const res = await fetch(apiUrl('/api/bills/export-cdr'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildCurrentBillPayload('DRAFT')),
      });
      if (res.ok) {
        const blob = await res.blob();
        triggerBlobDownload(blob, filename);
        triggerToast(`Downloaded CorelDRAW 12 file: ${filename}`);
        return;
      }
    } catch (_) {}

    const epsContent = [
      '%!PS-Adobe-3.0 EPSF-3.0',
      '%%Creator: Aadhunik Water Care Services CorelDRAW 12 Pipeline',
      `%%Title: ${billNo}`,
      '%%BoundingBox: 0 0 595 842',
      '%%Pages: 1',
      '%%EndComments',
      '/Helvetica-Bold findfont 16 scalefont setfont',
      '297 800 moveto (AADHUNIK WATER CARE SERVICES) dup stringwidth pop 2 div neg 0 rmoveto show',
      '/Helvetica findfont 9 scalefont setfont',
      '297 785 moveto (83/2, Raoji Bazar, Juni Indore, INDORE (M.P) - 452007) dup stringwidth pop 2 div neg 0 rmoveto show',
      `50 760 moveto (Bill No: ${billNo} | Date: ${date}) show`,
      `50 740 moveto (Institution: ${institutionName || 'CLIENT'}) show`,
      `50 720 moveto (Total: Rs. ${effectivePayableTotal.toFixed(2)}) show`,
      `50 700 moveto (In Words: ${autoAmountInWords}) show`,
      'showpage',
      '%%EOF',
    ].join('\n');
    triggerBlobDownload(new Blob([epsContent], { type: 'application/octet-stream' }), filename);
    triggerToast(`Downloaded CorelDRAW 12 file: ${filename}`);
  };

  const handleDownloadPdf = async () => {
    const filename = getPrefixedFilename('pdf');
    triggerToast('Preparing A4 PDF...');
    const captured = await captureExactA4Pdf();
    if (captured?.pdfBlob) {
      triggerBlobDownload(captured.pdfBlob, filename);
      triggerToast(`Downloaded PDF: ${filename}`);
      return;
    }
    if (editingBillId) {
      try {
        const res = await fetch(apiUrl(`/api/bills/${editingBillId}/pdf`));
        if (res.ok) {
          triggerBlobDownload(await res.blob(), filename);
          triggerToast(`Downloaded PDF: ${filename}`);
          return;
        }
      } catch (_) {}
    }
    window.print();
  };

  const handleSaveDraftBill = async () => {
    if (isSavingDraft) return;
    setIsSavingDraft(true);
    try {
      // Save draft cleanly without blocking on heavy canvas capture if it fails
      let capturedBase64 = null;
      try {
        const captured = await captureExactA4Pdf();
        capturedBase64 = captured?.pdfBase64 || null;
      } catch (_) {}

      const draftPayload = buildCurrentBillPayload('DRAFT');
      const payload = {
        ...draftPayload,
        exactPdfBase64: capturedBase64,
      };

      const res = await fetch(apiUrl('/api/bills'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const savedBill = data?.bill || data;
        if (savedBill?.id) setEditingBillId(savedBill.id);
        setRecentBills((prev) => {
          const filtered = prev.filter((b) => b.id !== savedBill.id && b.billNumber !== savedBill.billNumber);
          return [savedBill, ...filtered].slice(0, 10);
        });
        triggerToast(`Draft Bill #${savedBill.billNumber || billNo} saved successfully!`);
      } else {
        const errText = await res.text().catch(() => '');
        // Save locally into Recent Bills list so work isn't lost even if backend rejected
        const localDraft = { ...draftPayload, id: editingBillId || Date.now(), status: 'DRAFT' };
        setRecentBills((prev) => {
          const filtered = prev.filter((b) => b.id !== localDraft.id && b.billNumber !== localDraft.billNumber);
          return [localDraft, ...filtered].slice(0, 10);
        });
        triggerToast(`Draft saved locally (server returned ${res.status}${errText ? ': check backend logs' : ''}).`);
      }
    } catch (_) {
      const localDraft = { ...buildCurrentBillPayload('DRAFT'), id: editingBillId || Date.now(), status: 'DRAFT' };
      setRecentBills((prev) => {
        const filtered = prev.filter((b) => b.id !== localDraft.id && b.billNumber !== localDraft.billNumber);
        return [localDraft, ...filtered].slice(0, 10);
      });
      triggerToast(`Draft Bill #${billNo} saved locally (backend offline).`);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleEditSavedBill = async (b) => {
    const isDraft = String(b.status || '').toUpperCase() === 'DRAFT';
    let billNumberToUse = b.billNumber || formatBillNumber(billSequence);

    // If editing a DRAFT, sync its bill number with the latest sequential number from the DB
    if (isDraft) {
      try {
        const res = await fetch(apiUrl('/api/bills/next-number'));
        if (res.ok) {
          const data = await res.json();
          if (data.nextBillNumber && data.nextBillNumber !== billNumberToUse) {
            billNumberToUse = data.nextBillNumber;
            triggerToast(`Loaded Draft Bill and updated number to #${billNumberToUse} based on last dispatched bill.`);
          }
        }
      } catch (_) {}
    }

    setEditingBillId(b.id || null);
    setBillNo(billNumberToUse);
    setDate(b.billDate || date);
    setWoNo(b.workOrderNumber || '');
    setInstitutionName(b.institutionName || '');
    setInstitutionAddress(b.institutionAddress || '');
    setMobile(b.clientMobile || '');
    setEmail(b.clientEmail || '');
    setJobDetail(b.jobDetail || '');
    setGstEnabled(Boolean(b.gstEnabled));
    setCgstPercent(b.cgstPercent != null ? String(b.cgstPercent) : '');
    setSgstPercent(b.sgstPercent != null ? String(b.sgstPercent) : '');
    setIgstPercent(b.igstPercent != null ? String(b.igstPercent) : '');
    setPaymentBankBranch(b.paymentBankBranch || '');
    setChequeNo(b.chequeNo || '');
    setLang(b.language || 'en');

    if (b.bankDetailsJson) {
      try {
        const bk = JSON.parse(b.bankDetailsJson);
        setShowBankDetails(true);
        setBankHolderName(bk.bankHolderName || 'AADHUNIK WATER CARE SERVICES');
        setBankAccountNo(bk.bankAccountNo || '');
        setBankIfscCode(bk.bankIfscCode || '');
        setBankBranchName(bk.bankBranchName || 'INDORE');
      } catch (_) {}
    } else {
      setShowBankDetails(false);
    }

    try {
      const parsedCols = b.columnsJson ? JSON.parse(b.columnsJson) : DEFAULT_COLUMNS;
      setColumns(Array.isArray(parsedCols) && parsedCols.length > 0 ? parsedCols : DEFAULT_COLUMNS);
    } catch (_) {
      setColumns(DEFAULT_COLUMNS);
    }

    try {
      const parsedRows = b.lineItemsJson ? JSON.parse(b.lineItemsJson) : [];
      setRows(Array.isArray(parsedRows) ? parsedRows : []);
    } catch (_) {
      setRows([]);
    }

    setUploadedBillFile(null);
    setIsPreviewMode(false);
    setActiveTab('bill');
    if (!isDraft || billNumberToUse === b.billNumber) {
      triggerToast(`Loaded Bill #${billNumberToUse} for editing.`);
    }
  };

    const confirmDeleteDraftBill = async () => {
      if (!deleteDraftConfirmBill) return;
      const target = deleteDraftConfirmBill;
      const isDraft = String(target.status || '').toUpperCase() === 'DRAFT';

      // Only delete from DB if it is strictly a DRAFT bill
      if (isDraft) {
        try {
          if (target.id) {
            const res = await fetch(apiUrl(`/api/bills/${target.id}`), { method: 'DELETE' });
            if (!res.ok) {
              const errData = await res.json().catch(() => ({}));
              triggerToast(errData.message || `Could not delete Bill #${target.billNumber} from DB.`);
              setDeleteDraftConfirmBill(null);
              return;
            }
          }
        } catch (_) {
          triggerToast(`Network error while deleting Draft Bill #${target.billNumber}.`);
          setDeleteDraftConfirmBill(null);
          return;
        }
        triggerToast(`Deleted Draft Bill #${target.billNumber} from DB.`);
      } else {
        // Approved / Dispatched bill — keep safely in DB so bill numbering never resets
        triggerToast(`Removed Bill #${target.billNumber} from view only (kept safely in DB).`);
      }

      setRecentBills((prev) =>
        prev.filter((b) => b.id !== target.id && b.billNumber !== target.billNumber)
      );
      if (isDraft && editingBillId === target.id) {
        setEditingBillId(null);
      }
      setDeleteDraftConfirmBill(null);
    };

  const handleApproveBill = async () => {
    if (approveLockRef.current || isDispatchingBill) return;
    approveLockRef.current = true;
    setIsDispatchingBill(true);

    const sourceType = uploadedBillFile ? 'SELF_CREATED_BILL' : 'SYSTEM_GENERATED';
    const previousBillNo = billNo;
    let finalBillNo = billNo;
    let pdfFilename = getPrefixedFilename('pdf');
    let savedBill = null;
    let emailSent = false;
    let backendAvailable = false;

    try {
      // Wait a tick for React to disable button
      await new Promise((resolve) => setTimeout(resolve, 60));
      const captured = await captureExactA4Pdf();

      const payload = {
        ...buildCurrentBillPayload('APPROVED'),
        exactPdfBase64: captured?.pdfBase64 || null,
      };

      try {
        const url = activeBillingJobId
          ? apiUrl(`/api/bills?jobId=${activeBillingJobId}`)
          : apiUrl('/api/bills');
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          backendAvailable = true;
          const data = await res.json();
          savedBill = data?.bill || data;
          emailSent = Boolean(data?.emailSent);

          // If backend assigned an updated sequential bill number, update state & notify with popup
          if (savedBill?.billNumber && savedBill.billNumber !== previousBillNo) {
            finalBillNo = savedBill.billNumber;
            setBillNo(savedBill.billNumber);
            pdfFilename = `${sanitizeFilePart(institutionName, 'Client')}_${sanitizeFilePart(finalBillNo, 'bill')}.pdf`;
            window.alert(
              `Bill number updated from ${previousBillNo} to ${finalBillNo} based on the last dispatched bill.`
            );
          }
        }
      } catch (_) {}

      // If email wasn't sent (no email, invalid email, or SMTP error), download exact PDF locally
      if (!emailSent) {
        if (captured?.pdfBlob) {
          triggerBlobDownload(captured.pdfBlob, pdfFilename);
        } else if (backendAvailable && savedBill?.id) {
          try {
            const pdfRes = await fetch(apiUrl(`/api/bills/${savedBill.id}/pdf`));
            if (pdfRes.ok) triggerBlobDownload(await pdfRes.blob(), pdfFilename);
          } catch (_) {}
        } else {
          setTimeout(() => window.print(), 200);
        }
      }

      // Refresh recentBills from DB so all renumbered drafts show their updated numbers
      try {
        const recentRes = await fetch(apiUrl('/api/bills/recent'));
        if (recentRes.ok) {
          const recentData = await recentRes.json();
          if (Array.isArray(recentData)) setRecentBills(recentData);
        } else if (savedBill) {
          setRecentBills((prev) => {
            const filtered = prev.filter((b) => b.id !== savedBill.id);
            return [savedBill, ...filtered].slice(0, 10);
          });
        }
      } catch (_) {
        if (savedBill) {
          setRecentBills((prev) => {
            const filtered = prev.filter((b) => b.id !== savedBill.id);
            return [savedBill, ...filtered].slice(0, 10);
          });
        }
      }

      if (activeBillingJobId) {
        const targetJob = jobs.find((j) => j.id === activeBillingJobId);
        setJobs((prev) => prev.filter((j) => j.id !== activeBillingJobId));
        if (targetJob) {
          setBilledArchive((prev) => [{ ...targetJob, stage: 'Billed', billSourceType: sourceType, billNumberRef: finalBillNo }, ...prev]);
        }
        setActiveBillingJobId(null);
      }

      const wasEditingExistingBill = Boolean(editingBillId);

      // Keep the bill's saved ID so re-clicking Dispatch updates the same bill instead of creating a duplicate
      if (savedBill?.id) {
        setEditingBillId(savedBill.id);
      }

      // Only advance billNo for a brand-new bill (never when re-sending/editing an existing bill)
      if (!wasEditingExistingBill) {
        try {
          const nextRes = await fetch(apiUrl('/api/bills/next-number'));
          if (nextRes.ok) {
            const nextData = await nextRes.json();
            if (nextData.nextBillNumber) setBillNo(nextData.nextBillNumber);
          }
        } catch (_) {
          const nextSeq = billSequence + 1;
          setBillSequence(nextSeq);
          setBillNo(formatBillNumber(nextSeq));
        }
      }

      setShowApprovalModal(false);

      if (emailSent) {
        triggerToast(`Bill #${finalBillNo} Approved & emailed (${pdfFilename}) to ${email.trim()}!`);
      } else if (email && email.trim()) {
        triggerToast(`Bill #${finalBillNo} Approved! Email failed — downloaded ${pdfFilename} locally.`);
      } else {
        triggerToast(`Bill #${finalBillNo} Approved! No email provided — downloaded ${pdfFilename} locally.`);
      }
    } finally {
      setIsDispatchingBill(false);
      approveLockRef.current = false;
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      if (res.ok) { setIsAdminAuthenticated(true); return; }
    } catch (_) {}
    if (loginUser === 'admin' && loginPass === 'aadhunik@2026') setIsAdminAuthenticated(true);
    else setLoginError('Invalid credentials. Use admin / aadhunik@2026');
  };

  const showAdminNav = isAdminAuthenticated && isAdminRoute;
  return (
    <div className="min-h-screen bg-white text-zinc-950 font-sans">
      <Header
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        pendingEnquiriesCount={pendingEnquiries.length}
        isAdminAuthenticated={isAdminAuthenticated}
        isAdminRoute={isAdminRoute}
        onLogout={() => setIsAdminAuthenticated(false)}
      />

      {activeTab === 'home' && (
        <PublicPortal
          showHeroBadge={showAdminNav}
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

      {isAdminRoute && (activeTab === 'bill' || activeTab === 'kanban') && !isAdminAuthenticated && (
        <AdminLogin
          loginUser={loginUser} setLoginUser={setLoginUser}
          loginPass={loginPass} setLoginPass={setLoginPass}
          loginError={loginError}
          handleAdminLogin={handleAdminLogin}
        />
      )}

      {isAdminRoute && activeTab === 'kanban' && isAdminAuthenticated && (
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
          ownerEmail={ownerEmail} setOwnerEmail={setOwnerEmail}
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
          recentBills={recentBills}
          onEditSavedBill={handleEditSavedBill}
          onDeleteDraftBill={(b) => setDeleteDraftConfirmBill(b)}
        />
      )}

      {isAdminRoute && activeTab === 'bill' && isAdminAuthenticated && (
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
          handleSaveDraftBill={handleSaveDraftBill}
          isSavingDraft={isSavingDraft}
          handleDownloadCdr={handleDownloadCdr}
          handleDownloadPdf={handleDownloadPdf}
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
        isDispatching={isDispatchingBill}
        onCancel={() => setShowApprovalModal(false)}
        onApprove={handleApproveBill}
      />

      <DeleteDraftModal
        bill={deleteDraftConfirmBill}
        onCancel={() => setDeleteDraftConfirmBill(null)}
        onConfirm={confirmDeleteDraftBill}
      />

      <ToastNotification message={showSuccessToast} />
    </div>
  );
}
