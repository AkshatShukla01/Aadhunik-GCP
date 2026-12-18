import mediaAssets from '../config/mediaAssets.yaml';

export const DEFAULT_LOGO_URL = mediaAssets.media_assets.aadhunik_logo;

export const BRAND_INFO = {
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

export const LABELS = {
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
  },
};

export const KANBAN_STAGES = [
  'Lead Received',
  'Task Scheduled',
  'In Progress',
  'Completed',
];

export const DEFAULT_COLUMNS = [
  { id: 'col_no', key: 'no', labelEn: 'No.', labelHi: 'क्र.', widthClass: 'w-11 text-center' },
  { id: 'col_loc', key: 'location', labelEn: 'Location', labelHi: 'स्थान', widthClass: 'min-w-[125px]' },
  { id: 'col_type', key: 'tankType', labelEn: 'Tank Type', labelHi: 'टंकी प्रकार', widthClass: 'w-28 text-center' },
  { id: 'col_qnt', key: 'qnt', labelEn: 'Qnt.', labelHi: 'संख्या', widthClass: 'w-14 text-center' },
  { id: 'col_cap', key: 'capacity', labelEn: 'Capacity', labelHi: 'क्षमता', widthClass: 'w-24 text-center' },
  { id: 'col_rate', key: 'rate', labelEn: 'Rate', labelHi: 'दर', widthClass: 'w-24 text-center' },
  { id: 'col_amt', key: 'amount', labelEn: 'Amount', labelHi: 'राशि (रु.)', widthClass: 'w-28 text-right' },
];
