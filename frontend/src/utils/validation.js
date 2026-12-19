export function validateIndianPhone(raw) {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  const ten = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(ten);
}

export function validateEmailFormat(raw) {
  if (!raw || !raw.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}

export function validateTankSizeFormat(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return false;
  const match = trimmed.match(/\d+(\.\d+)?/);
  return match !== null && parseFloat(match[0]) > 0;
}

export function validateEnquiryFormData({
  enqName,
  enqPhone,
  enqEmail,
  enqAddress,
  enqTankCountInput,
  enqDate,
  todayIso,
  enqTanks,
}) {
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

  return errs;
}

export function validateOwnerSiteFormData({
  ownerClientName,
  ownerLocation,
  ownerPhone,
  ownerEmail,
  ownerTankCountInput,
  ownerTanks,
}) {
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
  if (!validateEmailFormat(ownerEmail)) {
    errs.email = 'Enter a valid email address (e.g. name@domain.com).';
  }
  const countNum = parseInt(ownerTankCountInput, 10);
  if (isNaN(countNum) || countNum < 1 || countNum > 50) {
    errs.tankCount = 'Tanks count must be between 1 and 50.';
  }
  const badTankIdx = ownerTanks.findIndex((tk) => !validateTankSizeFormat(tk.size));
  if (badTankIdx !== -1) {
    errs.tanks = `Tank #${badTankIdx + 1}: enter a valid numeric capacity (e.g. 10,000 Ltr.).`;
  }
  return errs;
}
