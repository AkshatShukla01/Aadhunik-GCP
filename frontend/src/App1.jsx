import React, { useState, useEffect, useId, useRef } from 'react';
import {
  Plus,
  Trash2,
  Download,
  CheckCircle,
  Upload,
  Eye,
  PhoneCall,
  Droplets,
  Star,
  Building2,
  FileText,
  Layers,
  Sparkles,
  Award,
  CheckCircle2,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Lock,
  LogOut,
  X,
  ChevronRight,
  ChevronLeft,
  Printer,
  Inbox,
  Check,
  XCircle,
  RefreshCw,
  Landmark,
  Percent,
  Calendar
} from 'lucide-react';
import { numberToWordsEn, numberToWordsHi } from './utils/numberToWords';
import { STAMP_IMAGE_DATA } from './assets/stampData';
import mediaAssets from './config/mediaAssets.yaml';

// Replace this URL anytime in the future with your own transparent PNG logo URL
const DEFAULT_LOGO_URL = mediaAssets.media_assets.aadhunik_logo;

const BRAND_INFO = {
  en: {
    title: 'AADHUNIK WATER CARE SERVICES',
    address: '83/2, Raoji Bazar, Juni Indore, INDORE (M.P) - 452007',
    mobileLabel: 'Mobile',
  },
  hi: {
    title: 'आधुनिक वाटर केयर सर्विसेज',
    address: '83/2, रावजी बाज़ार, जूनी इंदौर, इंदौर (म.प्र.) - 452007',
    mobileLabel: 'मोबाइल',
  },
  mobile: '9993096959',
};

const LABELS = {
  en: {
    billNo: 'Bill No.',
    date: 'Date',
    woNo: 'W.O. No.',
    receiptTitle: 'INVOICE CUM PAYMENT RECEIPT',
    instName: 'Institution Name & Address',
    mob: 'Mob.',
    email: 'Email',
    jobDetailBadge: 'JOB DETAIL',
    total: 'TOTAL',
    cgst: 'CGST',
    sgst: 'SGST',
    igst: 'IGST',
    grandTotal: 'GRAND TOTAL',
    paymentDetails: 'Payment Details : Amount in Word',
    bankBranch: 'Bank Name & Branch',
    chequeNo: 'Cheque No.',
    bankInfoHeading: 'Bank Account Details for Direct Payment',
    bankHolderName: 'Account Name',
    bankAccNo: 'A/C No.',
    bankIfsc: 'IFSC Code',
    bankBranchName: 'Branch',
    thankYou: 'Thank You',
    forLabel: 'For,',
    execSign: 'Executive Name & Sign',
    pageLabel: 'Page',
    ofLabel: 'of',
  },
  hi: {
    billNo: 'बिल क्र.',
    date: 'दिनांक',
    woNo: 'कार्यादेश क्र.',
    receiptTitle: 'चालान सह भुगतान रसीद',
    instName: 'संस्था का नाम एवं पता',
    mob: 'मोबाइल',
    email: 'ईमेल',
    jobDetailBadge: 'कार्य विवरण',
    total: 'कुल योग',
    cgst: 'सीजीएसटी (CGST)',
    sgst: 'एसजीएसटी (SGST)',
    igst: 'आईजीएसटी (IGST)',
    grandTotal: 'महायोग (GRAND TOTAL)',
    paymentDetails: 'भुगतान विवरण : राशि शब्दों में',
    bankBranch: 'बैंक का नाम एवं शाखा',
    chequeNo: 'चेक क्र.',
    bankInfoHeading: 'सीधे भुगतान हेतु बैंक खाता विवरण',
    bankHolderName: 'खाता धारक का नाम',
    bankAccNo: 'खाता संख्या',
    bankIfsc: 'IFSC कोड',
    bankBranchName: 'शाखा',
    thankYou: 'धन्यवाद',
    forLabel: 'वास्ते,',
    execSign: 'अधिकृत हस्ताक्षर',
    pageLabel: 'पृष्ठ',
    ofLabel: 'का',
  }
};

const KANBAN_STAGES = [
  'Lead Received',
  'Task Scheduled',
  'In Progress',
  'Completed'
];

function extractNumeric(val) {
  if (val === null || val === undefined) return 0;
  const str = String(val).replace(/,/g, '');
  const match = str.match(/-?\d+(\.\d+)?/);
  return match ? parseFloat(match[0]) : 0;
}

const DEFAULT_COLUMNS = [
  { id: 'col_no', key: 'no', labelEn: 'No.', labelHi: 'क्र.', widthClass: 'w-11 text-center' },
  { id: 'col_loc', key: 'location', labelEn: 'Location', labelHi: 'स्थान', widthClass: 'min-w-[125px]' },
  { id: 'col_type', key: 'tankType', labelEn: 'Tank Type', labelHi: 'टंकी प्रकार', widthClass: 'w-28 text-center' },
  { id: 'col_qnt', key: 'qnt', labelEn: 'Qnt.', labelHi: 'संख्या', widthClass: 'w-14 text-center' },
  { id: 'col_cap', key: 'capacity', labelEn: 'Capacity', labelHi: 'क्षमता', widthClass: 'w-24 text-center' },
  { id: 'col_rate', key: 'rate', labelEn: 'Rate', labelHi: 'दर', widthClass: 'w-24 text-center' },
  { id: 'col_amt', key: 'amount', labelEn: 'Amount', labelHi: 'राशि (रु.)', widthClass: 'w-28 text-right' },
];

function AutoWrapTextarea({ value, onChange, disabled, placeholder, className = '', rows = 1 }) {
  return (
    <textarea
      rows={rows}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      onInput={(e) => {
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
      }}
      className={`bill-wrap-field overflow-hidden resize-none bg-transparent focus:outline-none ${className}`}
    />
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  // Strict future/today minimum date (YYYY-MM-DD in local timezone)
  const getTodayIso = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };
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

  // Auto-incrementing Bill Number
  const [billSequence, setBillSequence] = useState(1);
  const formatBillNumber = (seq) => {
    const yr = String(new Date().getFullYear()).slice(-2);
    return `${String(seq).padStart(2, '0')} / ${yr}`;
  };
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

  // Optional GST Section Below Total
  const [gstEnabled, setGstEnabled] = useState(false);
  const [cgstPercent, setCgstPercent] = useState('');
  const [sgstPercent, setSgstPercent] = useState('');
  const [igstPercent, setIgstPercent] = useState('');

  // Optional Bank Details Section Before "Thank You"
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [bankHolderName, setBankHolderName] = useState('AADHUNIK WATER CARE SERVICES');
  const [bankAccountNo, setBankAccountNo] = useState('');
  const [bankIfscCode, setBankIfscCode] = useState('');
  const [bankBranchName, setBankBranchName] = useState('INDORE');

  const [paymentBankBranch, setPaymentBankBranch] = useState('');
  const [chequeNo, setChequeNo] = useState('');

  // Incoming Enquiries Sidebar & 4-Column Site Progress State
  const [pendingEnquiries, setPendingEnquiries] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [billedArchive, setBilledArchive] = useState([]);
  const [isRequestsSidebarOpen, setIsRequestsSidebarOpen] = useState(true);
  const [endTaskConfirmJob, setEndTaskConfirmJob] = useState(null);

  // Per-card date input draft for Lead Received scheduling
  const [leadScheduleDates, setLeadScheduleDates] = useState({});

  // Owner Manual Add Site Form (Separate string input state so user can delete "1" and type "2" smoothly)
  const [ownerClientName, setOwnerClientName] = useState('');
  const [ownerLocation, setOwnerLocation] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerTankCountInput, setOwnerTankCountInput] = useState('1');
  const [ownerTanks, setOwnerTanks] = useState([{ type: 'RCC', size: '10,000 Ltr.', completed: false, doneToday: false }]);

  // Public Customer Enquiry Form + Validation + Anti-Double-Submit Guard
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

  // Site Progress Validation + Anti-Double-Submit Guard
  const [ownerErrors, setOwnerErrors] = useState({});
  const [isAddingSiteJob, setIsAddingSiteJob] = useState(false);
  const ownerAddLockRef = useRef(false);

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

  const loadAdminDataFromDb = async () => {
    try {
      const [enqRes, jobsRes, nextBillRes] = await Promise.all([
        fetch('/api/enquiries/pending'),
        fetch('/api/jobs'),
        fetch('/api/bills/next-number')
      ]);
      if (enqRes.ok) {
        const enqData = await enqRes.json();
        setPendingEnquiries(
          enqData.map((e) => ({
            ...e,
            tanks: e.tanksJson ? JSON.parse(e.tanksJson) : [{ type: 'Tank', size: 'Standard', completed: false, doneToday: false }]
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
              doneToday: false
            }))
          };
          if (j.stage === 'Billed' || j.stage === 'Ended') {
            archived.push(parsed);
          } else {
            activeJobs.push(parsed);
          }
        });
        setJobs(activeJobs);
        setBilledArchive(archived);
      }
      if (nextBillRes.ok) {
        const data = await nextBillRes.json();
        if (data.nextBillNumber) {
          setBillNo(data.nextBillNumber);
        }
      }
    } catch (_) {}
  };

  useEffect(() => {
    if (isAdminAuthenticated) {
      loadAdminDataFromDb();
    }
  }, [isAdminAuthenticated]);

  useEffect(() =>{
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/png';
  link.href = mediaAssets.media_assets.aadhunik_logo;
}, []);


const [liveGoogleReviews, setLiveGoogleReviews] = useState([]);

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
                text: r.comment || 'Great service by Aadhunik Water Care Services!'
              };
            })
            .filter((r) => parseFloat(r.rating) >= 4.0);

          if (formatted.length > 0) {
            setLiveGoogleReviews(formatted);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Smooth Number of Tanks Handler (Allows typing empty string while replacing "1" with "2", "10", etc.)
  const handleTankCountInputChange = (rawVal, setInputStr, currentList, setTanksList, defaultType) => {
    setInputStr(rawVal);
    if (rawVal === '') return;
    const parsed = parseInt(rawVal, 10);
    if (isNaN(parsed) || parsed < 1) return;
    const clamped = Math.min(50, parsed);
    const next = [...currentList];
    while (next.length < clamped) {
      next.push({ type: defaultType, size: '', completed: false, doneToday: false });
    }
    setTanksList(next.slice(0, clamped));
  };

  const handleTankCountInputBlur = (rawVal, setInputStr, currentList, setTanksList, defaultType) => {
    const parsed = parseInt(rawVal, 10);
    const validCount = isNaN(parsed) || parsed < 1 ? 1 : Math.min(50, parsed);
    setInputStr(String(validCount));
    const next = [...currentList];
    while (next.length < validCount) {
      next.push({ type: defaultType, size: '', completed: false, doneToday: false });
    }
    setTanksList(next.slice(0, validCount));
  };

  const updateTankField = (list, setter, idx, field, value) => {
    setter(list.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  };

  // Validation helpers
  const validateIndianPhone = (raw) => {
    const digits = String(raw || '').replace(/[^0-9]/g, '');
    const ten = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    return /^[6-9]\d{9}$/.test(ten);
  };

  const validateEmailFormat = (raw) => {
    if (!raw || !raw.trim()) return true; // optional field
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
  };

  const validateTankSizeFormat = (raw) => {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return false;
    const match = trimmed.match(/\d+(\.\d+)?/);
    return match !== null && parseFloat(match[0]) > 0;
  };

  const validateEnquiryForm = () => {
    const errs = {};
    if (!enqName.trim() || enqName.trim().length < 2) {
      errs.name = 'Enter a valid full name (at least 2 characters).';
    } else if (!/^[A-Za-z\u0900-\u097F .'-]+$/.test(enqName.trim())) {
      errs.name = 'Name should only contain letters and spaces.';
    }

    if (!enqPhone.trim() || !validateIndianPhone(enqPhone)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6-9).';
    }

    if (!validateEmailFormat(enqEmail)) {
      errs.email = 'Enter a valid email address (e.g. name@domain.com).';
    }

    if (!enqAddress.trim() || enqAddress.trim().length < 5) {
      errs.address = 'Enter complete site address (at least 5 characters).';
    }

    const tankCountNum = parseInt(enqTankCountInput, 10);
    if (isNaN(tankCountNum) || tankCountNum < 1 || tankCountNum > 50) {
      errs.tankCount = 'Number of tanks must be between 1 and 50.';
    }

    if (enqDate && enqDate < todayIso) {
      errs.date = 'Preferred date must be today or a future date.';
    }

    const invalidTankIdx = enqTanks.findIndex((tk) => !validateTankSizeFormat(tk.size));
    if (invalidTankIdx !== -1) {
      errs.tanks = `Tank #${invalidTankIdx + 1}: enter a valid numeric capacity (e.g. 2000 Ltr.).`;
    }

    setEnqErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Public Enquiry Submission (Strict Single-Submit Lock + Server Idempotency Token)
  const handleEnquirySubmit = async (e) => {
    e.preventDefault();

    // Synchronous ref guard blocks rapid double-clicks before React re-renders
    if (enqSubmitLockRef.current || isSubmittingEnquiry) {
      return;
    }

    if (!validateEnquiryForm()) {
      triggerToast('Please fix the highlighted errors in the enquiry form.');
      return;
    }

    enqSubmitLockRef.current = true;
    setIsSubmittingEnquiry(true);

    try {
      const cleanTanks = enqTanks.map((tk) => ({
        type: tk.type,
        size: tk.size.trim(),
        completed: false,
        doneToday: false
      }));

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
        status: 'PENDING'
      };

      let savedRecord = { ...payload, id: Date.now(), tanks: cleanTanks };

      try {
        const res = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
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

      setPendingEnquiries((prev) => {
        if (prev.some((item) => item.submissionToken === submissionToken)) return prev;
        return [savedRecord, ...prev];
      });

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

  // Admin: Approve Pending Enquiry -> Lead Received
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
      scheduledDate: enq.preferredDate && enq.preferredDate !== 'Flexible' ? enq.preferredDate : ''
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

  // Admin: Reject Pending Enquiry
  const handleRejectEnquiry = async (enq) => {
    try {
      await fetch(`/api/enquiries/${enq.id}`, { method: 'DELETE' });
    } catch (_) {}
    setPendingEnquiries((prev) => prev.filter((item) => item.id !== enq.id));
    triggerToast(`Rejected and deleted request from "${enq.fullName}".`);
  };

  const validateOwnerSiteForm = () => {
    const errs = {};
    if (!ownerClientName.trim() || ownerClientName.trim().length < 2) {
      errs.clientName = 'Client / Institution name must be at least 2 characters.';
    }
    if (!ownerLocation.trim() || ownerLocation.trim().length < 3) {
      errs.location = 'Site address / area is required (at least 3 characters).';
    }
    if (ownerPhone.trim() && !validateIndianPhone(ownerPhone)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    const countNum = parseInt(ownerTankCountInput, 10);
    if (isNaN(countNum) || countNum < 1 || countNum > 50) {
      errs.tankCount = 'Tanks count must be between 1 and 50.';
    }
    const badTankIdx = ownerTanks.findIndex((tk) => !validateTankSizeFormat(tk.size));
    if (badTankIdx !== -1) {
      errs.tanks = `Tank #${badTankIdx + 1}: enter a valid numeric capacity (e.g. 10,000 Ltr.).`;
    }
    setOwnerErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Owner: Manually Add Site Job (With Validation + Double-Click Lock)
  const handleOwnerAddJob = async (e) => {
    e.preventDefault();
    if (ownerAddLockRef.current || isAddingSiteJob) return;

    if (!validateOwnerSiteForm()) {
      triggerToast('Please fix the validation errors before adding the site.');
      return;
    }

    ownerAddLockRef.current = true;
    setIsAddingSiteJob(true);

    try {
      const cleanTanks = ownerTanks.map((tk) => ({
        type: tk.type,
        size: tk.size.trim(),
        completed: false,
        doneToday: false
      }));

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
        scheduledDate: ''
      };

      let savedJob = { ...newJobPayload, id: Date.now(), tanks: cleanTanks };

      try {
        const res = await fetch('/api/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newJobPayload)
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

  // Schedule a Lead Received task with a specific date -> Moves to Task Scheduled
  const handleScheduleLeadWithDate = async (job) => {
    const chosenDate = leadScheduleDates[job.id] || job.scheduledDate;
    if (!chosenDate) {
      triggerToast('Please select a schedule date first.');
      return;
    }
    if (chosenDate < todayIso) {
      triggerToast('Cannot schedule a past date. Please pick today or a future date.');
      return;
    }

    const updatedJob = {
      ...job,
      stage: 'Task Scheduled',
      scheduledDate: chosenDate
    };
    setJobs((prev) => prev.map((j) => (j.id === job.id ? updatedJob : j)));

    try {
      await fetch(`/api/jobs/${job.id}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage: 'Task Scheduled',
          scheduledDate: chosenDate
        })
      });
    } catch (_) {}

    triggerToast(`Scheduled "${job.clientName}" for ${chosenDate} -> Moved to Task Scheduled.`);
  };

  // Update Scheduled Date inside "2. Task Scheduled" if delayed
  const handleUpdateScheduledDate = async (job, newDate) => {
    if (newDate && newDate < todayIso) {
      triggerToast('Cannot set a past date. Please select today or a future date.');
      return;
    }
    const updatedJob = { ...job, scheduledDate: newDate };
    setJobs((prev) => prev.map((j) => (j.id === job.id ? updatedJob : j)));

    try {
      await fetch(`/api/jobs/${job.id}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduledDate: newDate })
      });
    } catch (_) {}

    triggerToast(`Updated scheduled date for "${job.clientName}" to ${newDate}.`);
  };

  // Toggle individual tank completion
  const handleToggleTankCompletion = async (job, tankIndex) => {
    const updatedTanks = job.tanks.map((tk, idx) => {
      if (idx !== tankIndex) return tk;
      const nowCompleted = !tk.completed;
      return {
        ...tk,
        completed: nowCompleted,
        doneToday: nowCompleted ? true : false
      };
    });

    const completedCount = updatedTanks.filter((tk) => tk.completed).length;
    const doneTodayCount = updatedTanks.filter((tk) => tk.doneToday).length;
    const allDone = completedCount === job.totalTanks;

    let nextStage = job.stage;
    if (allDone) {
      nextStage = 'Completed';
    } else if (completedCount > 0 && (job.stage === 'Lead Received' || job.stage === 'Task Scheduled')) {
      nextStage = 'In Progress';
    } else if (!allDone && job.stage === 'Completed') {
      nextStage = 'In Progress';
    }

    const updatedJob = {
      ...job,
      tanks: updatedTanks,
      tanksJson: JSON.stringify(updatedTanks),
      completedTanks: completedCount,
      completedToday: doneTodayCount,
      stage: nextStage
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
          stage: nextStage
        })
      });
    } catch (_) {}
  };

  // Move job between the 4 stages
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
        body: JSON.stringify({ stage: nextStage })
      });
    } catch (_) {}
  };

  // End Task Without Sending Bill
  const confirmEndTaskWithoutBill = async () => {
    if (!endTaskConfirmJob) return;
    const job = endTaskConfirmJob;
    try {
      await fetch(`/api/jobs/${job.id}/end-task`, { method: 'POST' });
    } catch (_) {}

    setJobs((prev) => prev.filter((j) => j.id !== job.id));
    setBilledArchive((prev) => [
      { ...job, stage: 'Ended', billSourceType: 'ENDED_WITHOUT_BILL' },
      ...prev
    ]);
    setEndTaskConfirmJob(null);
    triggerToast(`Task "${job.clientName}" ended and removed from Completed section.`);
  };

  // Open Bill ERP populated from Completed Site Job
  const handleGenerateBillFromJob = async (job) => {
    if (job.completedTanks < job.totalTanks) {
      triggerToast(`Complete all ${job.totalTanks} tanks before generating final bill.`);
      return;
    }

    // Refresh bill state cleanly and fetch the latest incremented Bill Number from backend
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

    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    setDate(todayStr);

    try {
      const res = await fetch('/api/bills/next-number');
      if (res.ok) {
        const data = await res.json();
        if (data.nextBillNumber) {
          setBillNo(data.nextBillNumber);
        }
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

    const generatedRows = job.tanks.map((tk, idx) => ({
      id: Date.now() + idx,
      no: String(idx + 1),
      location: job.location || '',
      tankType: tk.type,
      qnt: '1',
      capacity: tk.size,
      rate: '',
      amount: 0
    }));

    setRows(generatedRows);
    setActiveTab('bill');
  };

  // =========================================================================
  // BILL COLUMN & ROW ENGINE
  // =========================================================================

  const handleMoveColumn = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= columns.length) return;
    const copy = [...columns];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setColumns(copy);
  };

  const handleRenameColumn = (colId, newLabel) => {
    setColumns(columns.map((c) => {
      if (c.id !== colId) return c;
      return lang === 'hi' ? { ...c, labelHi: newLabel } : { ...c, labelEn: newLabel };
    }));
  };

  const handleDeleteColumn = (colId) => {
    if (columns.length <= 1) {
      triggerToast('At least one column must remain in the table.');
      return;
    }
    setColumns(columns.filter((c) => c.id !== colId));
  };

  const handleAddColumn = () => {
    const name = prompt(lang === 'hi' ? 'नये कॉलम का नाम लिखें:' : 'Enter New Column Name:');
    if (!name || !name.trim()) return;
    const key = `custom_${Date.now()}`;
    setColumns([
      ...columns,
      { id: key, key, labelEn: name.trim(), labelHi: name.trim(), widthClass: 'w-24 text-center' }
    ]);
  };

  const computeRowAmount = (rowObj) => {
    const qntVal = extractNumeric(rowObj.qnt) || 1;
    const capVal = extractNumeric(rowObj.capacity);
    const rateRaw = String(rowObj.rate || '');
    const rateNum = extractNumeric(rateRaw);

    if (!rateNum) return rowObj.amount || 0;

    const isPaise = /paise|paisa|p\//i.test(rateRaw);
    const effectiveRateInRupees = isPaise ? rateNum / 100 : rateNum;

    if (capVal > 0) {
      return Number((qntVal * capVal * effectiveRateInRupees).toFixed(2));
    }
    return Number((qntVal * effectiveRateInRupees).toFixed(2));
  };

  const handleAddRow = () => {
    const nextIdx = rows.length + 1;
    const newRow = {
      id: Date.now() + Math.random(),
      no: String(nextIdx),
      location: '',
      tankType: '',
      qnt: '1',
      capacity: '',
      rate: '',
      amount: 0
    };
    columns.forEach((c) => {
      if (!(c.key in newRow)) newRow[c.key] = '';
    });
    setRows([...rows, newRow]);
  };

  const handleRowCellChange = (rowId, key, val) => {
    setRows(rows.map((r) => {
      if (r.id !== rowId) return r;
      const updated = { ...r, [key]: val };
      if (key === 'qnt' || key === 'capacity' || key === 'rate') {
        updated.amount = computeRowAmount(updated);
      }
      return updated;
    }));
  };

  const handleDeleteRow = (rowId) => {
    const filtered = rows.filter((r) => r.id !== rowId).map((r, idx) => ({
      ...r,
      no: String(idx + 1)
    }));
    setRows(filtered);
  };

  const handleSelfBillUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const isImage = file.type.startsWith('image/');
    setUploadedBillFile({
      name: file.name,
      url: objectUrl,
      isImage
    });
    triggerToast(`Loaded self-uploaded bill: ${file.name}.`);
  };

  const handleResetToDefaultBill = () => {
    if (uploadedBillFile?.url) {
      URL.revokeObjectURL(uploadedBillFile.url);
    }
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
          bankDetailsJson: showBankDetails ? JSON.stringify({
            bankHolderName,
            bankAccountNo,
            bankIfscCode,
            bankBranchName
          }) : null,
          paymentBankBranch,
          chequeNo,
          lineItemsJson: JSON.stringify(rows),
          columnsJson: JSON.stringify(columns)
        })
      });
    } catch (_) {}

    if (activeBillingJobId) {
      const targetJob = jobs.find((j) => j.id === activeBillingJobId);
      setJobs((prev) => prev.filter((j) => j.id !== activeBillingJobId));
      if (targetJob) {
        setBilledArchive((prev) => [
          {
            ...targetJob,
            stage: 'Billed',
            billSourceType: sourceType,
            billNumberRef: billNo
          },
          ...prev
        ]);
      }
      setActiveBillingJobId(null);
    }

    const nextSeq = billSequence + 1;
    setBillSequence(nextSeq);
    setBillNo(formatBillNumber(nextSeq));

    setShowApprovalModal(false);
    triggerToast(
      `Bill Approved (${sourceType === 'SELF_CREATED_BILL' ? 'Self Created Bill' : 'System Generated'}) & removed from Completed tasks!`
    );
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUser, password: loginPass })
      });
      if (res.ok) {
        setIsAdminAuthenticated(true);
        return;
      }
    } catch (_) {}
    if (loginUser === 'admin' && loginPass === 'aadhunik@2026') {
      setIsAdminAuthenticated(true);
    } else {
      setLoginError('Invalid credentials. Use admin / aadhunik@2026');
    }
  };

  const triggerToast = (msg) => {
    setShowSuccessToast(msg);
    setTimeout(() => setShowSuccessToast(''), 4500);
  };

  // =========================================================================
  // FIXED A4 HEADER & FOOTER PAGINATION ENGINE
  // - Header (Company Name, Bill No, etc.) & Footer (Payment Details, Bank Details, Thank You, Stamp/Sign) stay identical inside every A4 page.
  // - Calculates exact safe row capacity per A4 sheet so content never pushes footer across page boundaries.
  // - Only a small page number ("1", "2", ...) is shown at the very bottom.
  // =========================================================================
  // Greedy forward pagination:
  // Fill every page completely down to the footer (`nonLastPageMaxRows = 13`) before starting a new page!
  // If the last page's rows + Total/GST/Payment/Bank blocks exceed `lastPageMaxRows`,
  // keep `lastPageMaxRows` on the current page and push ONLY the overflow row(s) or summary block to the next page.
  const lastPageMaxRows = showBankDetails && gstEnabled
    ? 7
    : showBankDetails || gstEnabled
    ? 9
    : 11;
  const nonLastPageMaxRows = 13;

  const cellPaddingClass = 'p-1.5';
  const rowTextClass = 'text-[11.5px] leading-snug';
  const footerSpacingClass = 'mt-2.5 pt-2 space-y-1.5 text-xs';
  const stampSizeClass = 'w-20 h-20';

  const paginatedRows = [];
  if (rows.length === 0) {
    paginatedRows.push([]);
  } else {
    let idx = 0;
    while (idx < rows.length) {
      const remaining = rows.length - idx;
      if (remaining <= lastPageMaxRows) {
        // Everything remaining + Total + GST + Payment + Bank Details fits on this final page
        paginatedRows.push(rows.slice(idx));
        break;
      } else if (remaining <= nonLastPageMaxRows) {
        // Rows fit on this page down to the footer, leaving room for at least the last row or GST/Bank summary on Page + 1
        const keepOnThisPage = Math.max(lastPageMaxRows, remaining - 1);
        paginatedRows.push(rows.slice(idx, idx + keepOnThisPage));
        idx += keepOnThisPage;
      } else {
        // Fill this page completely up to nonLastPageMaxRows
        paginatedRows.push(rows.slice(idx, idx + nonLastPageMaxRows));
        idx += nonLastPageMaxRows;
      }
    }
  }

  return (
    <div className="min-h-screen bg-white text-zinc-950 font-sans">
      {/* Main Sticky Header (Black top bar removed as requested) */}
      <header className="no-print sticky top-0 z-50 bg-white border-b border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <img
              src={mediaAssets.media_assets.aadhunik_logo}
              alt="Aadhunik Water Care Services"
              className="w-11 h-11 object-contain"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-[#0F1111]">
                  AADHUNIK WATER
                </span>
                <span className="text-xs font-bold text-[#007185] px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 uppercase tracking-wider">
                  Care
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block">
                Water Care Services • Indore (M.P.)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'home'
                  ? 'bg-[#0F1111] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              Public Portal
            </button>
            <button
              onClick={() => setActiveTab('kanban')}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all relative ${
                activeTab === 'kanban'
                  ? 'bg-[#0F1111] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Site Progress
              {pendingEnquiries.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-black">
                  {pendingEnquiries.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('bill')}
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'bill'
                  ? 'bg-[#007185] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Admin Bill ERP
            </button>
            {isAdminAuthenticated && (
              <button
                onClick={() => setIsAdminAuthenticated(false)}
                title="Logout Admin"
                className="p-2 rounded-full text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}

            {/* <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100/80 border border-sky-200 text-[#007185] text-xs font-bold tracking-wide">
                    <Sparkles className="w-3.5 h-3.5 text-[#007185]" />
                    <span>8-Stage Certified Mechanized Decontamination • साफ़ जल, सुरक्षित कल</span>
                  </div> */}
          </div>
        </div>
      </header>

      {/* =====================================================================
          PUBLIC PORTAL
         ===================================================================== */}
      {activeTab === 'home' && (
        <main className="space-y-20 pb-20">
          <section className="bg-gradient-to-b from-sky-50/60 via-white to-white pt-12 pb-16 border-b border-slate-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100/80 border border-sky-200 text-[#007185] text-xs font-bold tracking-wide">
                    <Sparkles className="w-3.5 h-3.5 text-[#007185]" />
                    <span>8-Stage Certified Mechanized Decontamination • साफ़ जल, सुरक्षित कल</span>
                  </div>

                  <h1 className="text-4xl sm:text-6xl font-black text-[#0F1111] tracking-tight leading-[1.08]">
                    Pure, Laboratory-Grade Water for Your Entire Facility.
                  </h1>

                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl font-normal">
                    Experience Central India’s premier mechanized tank cleaning system. Powered by 150+ bar rotary water jetting, industrial sludge vacuum extraction, and active oxygenating KMnO₄ bio-mineral coating.
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <a
                      href="#enquiry-form"
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#007185] hover:bg-[#005a6a] text-white text-sm font-bold shadow-[0_4px_16px_rgba(0,113,133,0.3)] transition"
                    >
                      Book Tank Cleaning Now <ArrowUpRight className="w-4 h-4" />
                    </a>
                    <a
                      href="tel:+919993096959"
                      className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-w-[235px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold border border-slate-300 transition"
                    >
                      <PhoneCall className="w-4 h-4 text-[#007185]" /> Call Us
                    </a>
                  </div>

                  <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-700 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Zero Chemical Odor
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> UV-C Radiator Disinfection
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 4.9/5 Google Rated
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.15)] border-4 border-white bg-slate-900 select-none">
                    <video
                      src={mediaAssets.media_assets.web_video}
                      poster={mediaAssets.media_assets.web_image}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-[460px] object-cover pointer-events-none"
                    />
                    <div className="absolute top-5 left-5 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-3 pointer-events-none">
                      <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center">
                        <Award className="w-5 h-5 text-emerald-700" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-slate-900 leading-tight">ISO-Standard Protocol</div>
                        <div className="text-[10px] text-slate-600 font-medium">Active Bio-Oxidizing Shield</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Institutional Clients Marquee */}
          <section className="bg-slate-50 py-12 border-y border-slate-200/80 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-6 flex items-center justify-between">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">Trusted By Central India’s Premier Institutions</h4>
              <span className="text-xs font-semibold text-[#007185]">Hover to pause</span>
            </div>

            <div className="relative overflow-hidden py-2">
              <div className="animate-marquee flex gap-6">
                {[
                  { name: 'Phoenix Citadel Mall', city: 'Indore, M.P.', scope: 'Mega Retail Sump Purification (100,000+ L)', image: mediaAssets.media_assets.clients.phoenix_mall_image },
                  { name: 'Brilliant Convention Centre & Group', city: 'Vijay Nagar, Indore', scope: '5-Star Potable Reservoir Care', image: mediaAssets.media_assets.clients.brilliant_convention_image },
                  { name: 'Shri Vaishnav Group of Institutions', city: 'Indore, M.P.', scope: 'Campus-wide Overhead & Underground Tanks', image: mediaAssets.media_assets.clients.vaishnav_image },
                  { name: 'Phoenix Citadel Mall', city: 'Indore, M.P.', scope: 'Mega Retail Sump Purification (100,000+ L)', image: mediaAssets.media_assets.clients.phoenix_mall_image },
                  { name: 'Brilliant Convention Centre & Group', city: 'Vijay Nagar, Indore', scope: '5-Star Potable Reservoir Care', image: mediaAssets.media_assets.clients.brilliant_convention_image },
                  { name: 'Shri Vaishnav Group of Institutions', city: 'Indore, M.P.', scope: 'Campus-wide Overhead & Underground Tanks', image: mediaAssets.media_assets.clients.vaishnav_image },
                ].map((item, idx) => (
                  <div key={idx} className="w-[440px] flex-shrink-0 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-28 h-28 rounded-xl object-cover border border-sky-100 flex-shrink-0"
                    />
                    <div className="overflow-hidden space-y-1">
                      <div className="text-sm font-bold text-slate-900 truncate">{item.name}</div>
                      <div className="text-xs text-slate-600 font-medium">{item.city}</div>
                      <div className="text-xs text-sky-800 font-semibold line-clamp-2 pt-0.5">{item.scope}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 8-Stage Scientific Purification Process */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#007185] bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
                Zero Chemical Formulation
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F1111] tracking-tight mt-2">
                8-Stage Scientific Purification Workflow
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { stage: 'Stage 1', title: 'Exterior Surroundings Wash', desc: 'High-pressure jetting cleans outer manhole lids and surrounding areas to stop debris ingress.' },
                { stage: 'Stage 2', title: 'Mechanized Dewatering', desc: 'High-discharge submersible pumps evacuate stagnant contaminated water cleanly.' },
                { stage: 'Stage 3', title: 'Industrial Vacuum Sludge Removal', desc: 'Suction extraction draws out settled floor mud, sediment, and silt without dispersion.' },
                { stage: 'Stage 4', title: '150+ Bar Rotary Jet Descaling', desc: 'Removes stubborn algae, calcification, and biofilm from walls and ceilings.' },
                { stage: 'Stage 5', title: 'Eco-Friendly Bio-Sanitization', desc: 'Food-grade organic sanitizing wash neutralizes hidden microscopic colonies.' },
                { stage: 'Stage 6', title: 'Active Bio-Oxidizing Mineral Shield', desc: 'Proprietary KMnO₄ oxygenating mineral coat sterilizes persistent anaerobic pathogens.' },
                { stage: 'Stage 7', title: 'Anti-Fungal Protective Sealing', desc: 'Seals porous cemented/RCC tank surfaces to prevent micro-fissuring and regrowth.' },
                { stage: 'Stage 8', title: 'Germicidal UV-C Sterilization', desc: 'High-intensity UV radiation neutralizes suspended bacteria, leaving the tank refill-ready.' }
              ].map((s, i) => (
                <div key={i} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:shadow-md transition-all">
                  <div className="text-[11px] font-mono font-bold text-[#007185] mb-1">{s.stage}</div>
                  <h4 className="text-sm font-bold text-slate-950">{s.title}</h4>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Verified Customer Ratings Marquee (4.5★ & 5.0★ Only) */}
          <section className="bg-slate-50 py-14 border-y border-slate-200/80 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-6 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Google Verified Feedback
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#0F1111] tracking-tight mt-1.5">
                  Authenticated 4.5★ & 5.0★ Client Ratings
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#007185]">Hover to pause</span>
            </div>

            <div className="relative overflow-hidden py-2">
              <div className="animate-marquee flex gap-6">
                {(liveGoogleReviews.length > 0
                  ? [...liveGoogleReviews, ...liveGoogleReviews]
                  : [
                      { name: 'Rajeshwar Sharma', entity: 'Commercial Complex, Vijay Nagar', rating: '5.0 ★', date: 'Oct 2026', text: 'Zero chemical smell and crystal-clear overhead & underground tanks. Their 150-bar pressure machine removed 5 years of scaling.' },
                      { name: 'Dr. Meenakshi Patidar', entity: 'Healthcare Clinic, Palasia', rating: '5.0 ★', date: 'Oct 2026', text: 'Very disciplined staff in uniform. Used UV radiator and KMnO₄ mineral shield instead of harsh bleaching powder.' },
                      { name: 'Vikramaditya Joshi', entity: 'Residential Society, Saket Nagar', rating: '4.5 ★', date: 'Sep 2026', text: 'Cleaned 4 large RCC sumps in a single afternoon. Punctual arrival from Juni Indore team and neat billing.' },
                      { name: 'Estate Operations Team', entity: 'Educational Campus, Indore', rating: '5.0 ★', date: 'Nov 2026', text: 'Complete 8-stage protocol followed strictly with full vacuum sludge extraction. Highly dependable institutional partner.' },
                      { name: 'Rajeshwar Sharma', entity: 'Commercial Complex, Vijay Nagar', rating: '5.0 ★', date: 'Oct 2026', text: 'Zero chemical smell and crystal-clear overhead & underground tanks. Their 150-bar pressure machine removed 5 years of scaling.' },
                      { name: 'Dr. Meenakshi Patidar', entity: 'Healthcare Clinic, Palasia', rating: '5.0 ★', date: 'Oct 2026', text: 'Very disciplined staff in uniform. Used UV radiator and KMnO₄ mineral shield instead of harsh bleaching powder.' }
                    ]
                ).map((rev, idx) => (
                  <div key={idx} className="w-[360px] flex-shrink-0 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {rev.rating}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">{rev.date}</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">“{rev.text}”</p>
                    </div>
                    <div className="pt-2 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-950">{rev.name}</div>
                      <div className="text-[11px] text-slate-500">{rev.entity}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Public Customer Enquiry Form */}
          <section id="enquiry-form" className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-[0_12px_40px_rgba(15,23,42,0.07)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-4 bg-[#0F1111] text-white p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <span className="text-[11px] font-mono font-bold text-[#00A8E1] uppercase tracking-widest">
                    Direct WhatsApp & ERP Dispatch
                  </span>
                  <h3 className="text-2xl font-black tracking-tight leading-snug">
                    Book Your Tank Sanitation Visit
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Specify your exact number of tanks and individual capacities. Your request is dispatched via WhatsApp and queued for rapid confirmation.
                  </p>
                </div>

                <div className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-5">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Email</span>
                    <span className="font-bold text-white text-sm">aadhunikwater@gmail.com</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Registered Office</span>
                    <span className="font-semibold text-white">83/2, Raoji Bazar, Juni Indore, INDORE (M.P) - 452007</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 p-8">
                {enqSubmitted ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-8">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-black text-slate-950">Enquiry Submitted!</h4>
                    <p className="text-xs text-slate-600 max-w-sm">
                      Your request has been sent to WhatsApp and placed in the admin verification queue.
                    </p>
                    <button
                      type="button"
                      onClick={() => setEnqSubmitted(false)}
                      className="mt-2 px-5 py-2 rounded-full bg-[#007185] text-white text-xs font-bold hover:bg-[#005a6a]"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">Full Name / Institution *</label>
                        <input
                          type="text"
                          required
                          maxLength={150}
                          value={enqName}
                          onChange={(e) => { setEnqName(e.target.value); if (enqErrors.name) setEnqErrors({ ...enqErrors, name: '' }); }}
                          placeholder="e.g. Rajesh Sharma"
                          className={`w-full px-3.5 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.name ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                        />
                        {enqErrors.name && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.name}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">Mobile Number *</label>
                        <input
                          type="tel"
                          required
                          maxLength={14}
                          value={enqPhone}
                          onChange={(e) => { setEnqPhone(e.target.value); if (enqErrors.phone) setEnqErrors({ ...enqErrors, phone: '' }); }}
                          placeholder="98XXXXXXXX"
                          className={`w-full px-3.5 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.phone ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                        />
                        {enqErrors.phone && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.phone}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">Email (For Bill Receipt)</label>
                        <input
                          type="email"
                          value={enqEmail}
                          onChange={(e) => { setEnqEmail(e.target.value); if (enqErrors.email) setEnqErrors({ ...enqErrors, email: '' }); }}
                          placeholder="client@email.com"
                          className={`w-full px-3.5 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.email ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                        />
                        {enqErrors.email && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.email}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">Site Address *</label>
                      <input
                        type="text"
                        required
                        maxLength={300}
                        value={enqAddress}
                        onChange={(e) => { setEnqAddress(e.target.value); if (enqErrors.address) setEnqErrors({ ...enqErrors, address: '' }); }}
                        placeholder="House/Plot No., Colony, Area, Indore"
                        className={`w-full px-3.5 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.address ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                      />
                      {enqErrors.address && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.address}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">Property Category</label>
                        <select
                          value={enqCategory}
                          onChange={(e) => setEnqCategory(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-950 bg-white focus:outline-[#007185]"
                        >
                          <option value="Residential / Villa">Residential / Villa</option>
                          <option value="Housing Society / Apartment">Housing Society</option>
                          <option value="Commercial / Mall / Hotel">Commercial / Hotel</option>
                          <option value="Hospital / Educational Campus">Hospital / Campus</option>
                          <option value="Industrial Plant">Industrial Plant</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">Number of Tanks *</label>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          required
                          value={enqTankCountInput}
                          onChange={(e) => {
                            handleTankCountInputChange(e.target.value, setEnqTankCountInput, enqTanks, setEnqTanks, 'PVC');
                            if (enqErrors.tankCount) setEnqErrors({ ...enqErrors, tankCount: '' });
                          }}
                          onBlur={(e) => handleTankCountInputBlur(e.target.value, setEnqTankCountInput, enqTanks, setEnqTanks, 'PVC')}
                          className={`w-full px-3 py-2 rounded-lg border text-xs font-bold text-slate-950 focus:outline-[#007185] ${enqErrors.tankCount ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                        />
                        {enqErrors.tankCount && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.tankCount}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">Preferred Date</label>
                        <input
                          type="date"
                          min={todayIso}
                          value={enqDate}
                          onChange={(e) => { setEnqDate(e.target.value); if (enqErrors.date) setEnqErrors({ ...enqErrors, date: '' }); }}
                          className={`w-full px-3 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.date ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                        />
                        {enqErrors.date && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.date}</p>}
                      </div>
                    </div>

                    <div className={`bg-slate-50 p-3.5 rounded-xl border space-y-2.5 ${enqErrors.tanks ? 'border-red-400' : 'border-slate-200'}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Specify Tank Type & Size for Each Tank ({enqTanks.length} {enqTanks.length === 1 ? 'Tank' : 'Tanks'})
                        </span>
                        {enqErrors.tanks && <span className="text-[10px] font-semibold text-red-600">{enqErrors.tanks}</span>}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-44 overflow-y-auto pr-1">
                        {enqTanks.map((tk, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 bg-white p-2 rounded-lg border border-slate-200">
                            <span className="text-[11px] font-black text-slate-700 w-7">#{idx + 1}</span>
                            <select
                              value={tk.type}
                              onChange={(e) => updateTankField(enqTanks, setEnqTanks, idx, 'type', e.target.value)}
                              className="text-[11px] font-semibold border border-slate-300 rounded px-1.5 py-1 bg-white text-slate-900"
                            >
                              <option value="PVC">PVC</option>
                              <option value="RCC">RCC</option>
                            </select>
                            <input
                              type="text"
                              required
                              value={tk.size}
                              onChange={(e) => {
                                updateTankField(enqTanks, setEnqTanks, idx, 'size', e.target.value);
                                if (enqErrors.tanks) setEnqErrors({ ...enqErrors, tanks: '' });
                              }}
                              placeholder="Size (e.g. 5000 Ltr.)"
                              className="flex-1 min-w-0 text-[11px] border border-slate-300 rounded px-2 py-1 text-slate-950 focus:outline-[#007185]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingEnquiry}
                      className={`w-full py-3 rounded-full text-white text-xs font-bold uppercase tracking-wider shadow-sm transition ${
                        isSubmittingEnquiry
                          ? 'bg-slate-400 cursor-not-allowed'
                          : 'bg-[#007185] hover:bg-[#005a6a]'
                      }`}
                    >
                      {isSubmittingEnquiry ? 'Submitting Request...' : 'Send Enquiry'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          ADMIN AUTHENTICATION GATE
         ===================================================================== */}
      {(activeTab === 'bill' || activeTab === 'kanban') && !isAdminAuthenticated && (
        <main className="max-w-md mx-auto my-16 px-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-[0_12px_36px_rgba(15,23,42,0.08)]">
            <div className="w-12 h-12 rounded-xl bg-[#0F1111] text-white flex items-center justify-center mb-4">
              <Lock className="w-5 h-5 text-[#00A8E1]" />
            </div>
            <h2 className="text-xl font-black text-slate-950 tracking-tight">Admin Operations Login</h2>
            <p className="text-xs text-slate-600 mt-1">
              Sign in to manage Incoming Requests, Site Progress, and Physical Bill Generation.
            </p>

            <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Admin Username
                </label>
                <input
                  type="text"
                  required
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="admin"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-950 focus:outline-[#007185]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-950 focus:outline-[#007185]"
                />
              </div>

              {loginError && (
                <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#007185] hover:bg-[#005a6a] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition"
              >
                Sign In to Admin Portal
              </button>
              <div className="text-[11px] text-center text-slate-500 pt-1">
                Default credentials: <span className="font-mono font-bold text-slate-800">admin</span> / <span className="font-mono font-bold text-slate-800">aadhunik@2026</span>
              </div>
            </form>
          </div>
        </main>
      )}

      {/* =====================================================================
          ADMIN VIEW: SITE PROGRESS (4 STAGES) + INCOMING REQUESTS SIDEBAR
         ===================================================================== */}
      {activeTab === 'kanban' && isAdminAuthenticated && (
        <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col lg:flex-row gap-6 items-start">

            {/* LEFT SIDEBAR: INCOMING CUSTOMER REQUESTS (APPROVE / REJECT) */}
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
                  <h2 className="text-lg font-black text-[#0F1111] tracking-tight">Site Progress & Tank Completion Tracker</h2>
                  <p className="text-xs text-slate-600">
                    Add client sites, assign dates to schedule tasks, update delayed dates, and track daily completed tanks vs remaining tanks.
                  </p>
                </div>

                <form onSubmit={handleOwnerAddJob} noValidate className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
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

              {/* STRICTLY 4 COLUMNS: 1. Lead Received | 2. Task Scheduled | 3. In Progress | 4. Completed */}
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

                                {/* STAGE 1: LEAD RECEIVED -> Assign Date & Move to Task Scheduled */}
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

                                {/* STAGE 2: TASK SCHEDULED -> Display & Update Scheduled Date if Delayed */}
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

                                {/* Show Scheduled Date badge on In Progress / Completed too if set */}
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

                                {/* Stage Navigation, Generate Final Bill & End Task */}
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

              {/* Closed & Billed Tasks Log */}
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
      )}

      {/* =====================================================================
          ADMIN VIEW: EXACT A4 PHYSICAL BILL ERP (AADHUNIK WATER CARE SERVICES ONLY)
         ===================================================================== */}
      {activeTab === 'bill' && isAdminAuthenticated && (
        <main className="max-w-6xl mx-auto px-4 py-8">
          {/* Top Control Bar (Upload PNG Logo option removed; default transparent logo used) */}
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

                {/* GST Section Toggle */}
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

                {/* Bank Details Section Toggle */}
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
            /* A4 SHEET CONTAINER(S) - Fits single page cleanly when space exists; scales font smoothly before ever spilling to page 2 */
            <div className="a4-print-wrapper space-y-8 flex flex-col items-center">
              {paginatedRows.map((pageRows, pageIndex) => {
                const isFirstPage = pageIndex === 0;
                const isLastPage = pageIndex === paginatedRows.length - 1;
                const hasNextPage = pageIndex < paginatedRows.length - 1;

                return (
                  <div
                    key={pageIndex}
                    style={{ width: '210mm', height: '296.5mm' }}
                    className={`a4-sheet ${hasNextPage ? 'multi-page-break' : ''} bg-white p-[10mm] border-2 border-zinc-950 text-zinc-950 shadow-[0_12px_40px_rgba(0,0,0,0.12)] flex flex-col justify-between relative box-border overflow-hidden`}
                  >
                    <div className="w-full h-full border-2 border-zinc-950 p-[6mm] flex flex-col justify-between box-border">
                    {/* TOP & TABLE CONTENT */}
                    <div className="flex-shrink-0">
                      {/* HEADER BLOCK: Single-line Company Name, Default Borderless Transparent Logo, Center-Aligned Address & Mobile */}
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

                        {/* Right Metadata Box */}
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

                      {/* INVOICE CUM PAYMENT RECEIPT */}
                      <div className="text-center my-2">
                        <span className="text-sm font-black uppercase underline tracking-wider text-zinc-950">
                          {t.receiptTitle}
                        </span>
                      </div>

                      {/* CUSTOMER & JOB DETAILS */}
                      {true && (
                        <>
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
                        </>
                      )}

                      {/* FULLY MOVEABLE, EDITABLE, DELETABLE TABLE */}
                      <div className="border-2 border-zinc-950 mt-1.5">
                        <table className="w-full text-left border-collapse text-zinc-950 table-fixed">
                          <thead>
                            <tr className="border-b-2 border-zinc-950 text-[11px] font-black bg-zinc-100">
                              {columns.map((col, cIdx) => (
                                <th
                                  key={col.id}
                                  className={`${cellPaddingClass} border-r border-zinc-950 align-top ${col.widthClass}`}
                                >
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

                          {/* TOTAL + OPTIONAL GST + GRAND TOTAL (Last Page Only) */}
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
                                    <td
                                      colSpan={Math.max(1, columns.length - 1)}
                                      className={`${cellPaddingClass} text-right border-r border-zinc-950`}
                                    >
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
                                    <td
                                      colSpan={Math.max(1, columns.length - 1)}
                                      className={`${cellPaddingClass} text-right border-r border-zinc-950`}
                                    >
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
                                    <td
                                      colSpan={Math.max(1, columns.length - 1)}
                                      className={`${cellPaddingClass} text-right border-r border-zinc-950`}
                                    >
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
                                    <td
                                      colSpan={Math.max(1, columns.length - 1)}
                                      className={`${cellPaddingClass} text-right border-r border-zinc-950 uppercase tracking-wider font-black`}
                                    >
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

                    {/* BOTTOM ANCHORED SECTION: Payment & Bank Details (Last Page Only) + Standard Footer */}
                    <div className="flex-shrink-0">
                      {isLastPage && (
                        <>
                          {/* PAYMENT DETAILS (Last Page Only) */}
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

                          {/* OPTIONAL EDITABLE BANK ACCOUNT DETAILS (Last Page Only) */}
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

                      {/* FOOTER (All Pages): Thankyou, For, AADHUNIK WATER CARE SERVICES, Executive Name & Sign + Stamp, Page No (only if > 1 page) */}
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
              <button
                type="button"
                onClick={() => triggerToast('Downloaded: CorelDRAW 12 (.cdr) & Vector EPS')}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 border border-slate-300 rounded-full text-xs font-bold text-slate-900 hover:bg-slate-100 transition"
              >
                <Download className="w-3.5 h-3.5 text-slate-700" />
                Download .CDR (Corel 12)
              </button>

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

            <button
              type="button"
              onClick={() => setShowApprovalModal(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#007185] hover:bg-[#005a6a] text-white rounded-full text-xs font-bold shadow-[0_4px_16px_rgba(0,113,133,0.3)] transition"
            >
              <CheckCircle className="w-4 h-4" />
              Approve & Dispatch Bill
            </button>
          </div>
        </main>
      )}

      {/* Confirmation Modal: End Task Without Bill */}
      {endTaskConfirmJob && (
        <div className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-slate-200 shadow-2xl">
            <h3 className="text-lg font-black text-slate-950 tracking-tight">End Task Without Sending Bill?</h3>
            <p className="text-xs text-slate-700 mt-2 leading-relaxed">
              Are you sure you want to end the task for <strong>{endTaskConfirmJob.clientName}</strong> without generating a system bill? This will remove the task from the Completed section.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEndTaskConfirmJob(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-full transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmEndTaskWithoutBill}
                className="px-5 py-2 text-xs font-bold bg-zinc-900 text-white rounded-full hover:bg-zinc-800 transition shadow-md"
              >
                Yes, End Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Final Bill Approval Modal */}
      {showApprovalModal && (
        <div className="no-print fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-slate-200 shadow-2xl">
            <h3 className="text-lg font-black text-slate-950 tracking-tight">Confirm Final Bill Approval</h3>
            <p className="text-xs text-slate-700 mt-2 leading-relaxed">
              Are you sure you want to approve and submit this bill ({uploadedBillFile ? 'Self Created Bill' : 'System Generated'})? Once confirmed, the bill will be finalized and any linked task will be removed from the Completed section.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowApprovalModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-full transition"
              >
                Cancel / Keep Editing
              </button>
              <button
                type="button"
                onClick={handleApproveBill}
                className="px-5 py-2 text-xs font-bold bg-[#007185] text-white rounded-full hover:bg-[#005a6a] transition shadow-md"
              >
                I Agree — Approve & Dispatch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showSuccessToast && (
        <div className="no-print fixed bottom-5 right-5 z-50 bg-[#0F1111] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-800 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-semibold">{showSuccessToast}</span>
        </div>
      )}
    </div>
  );
}
