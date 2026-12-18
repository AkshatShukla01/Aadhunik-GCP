export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatBillNumber(seq) {
  const yr = String(new Date().getFullYear()).slice(-2);
  return `${String(seq).padStart(2, '0')} / ${yr}`;
}

export function extractNumeric(val) {
  if (val === null || val === undefined) return 0;
  const str = String(val).replace(/,/g, '');
  const match = str.match(/-?\d+(\.\d+)?/);
  return match ? parseFloat(match[0]) : 0;
}

export function computeRowAmount(rowObj) {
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
}

export function paginateBillRows(rows, showBankDetails, gstEnabled) {
  const lastPageMaxRows =
    showBankDetails && gstEnabled ? 7 : showBankDetails || gstEnabled ? 9 : 11;
  const nonLastPageMaxRows = 13;

  const paginatedRows = [];
  if (rows.length === 0) {
    paginatedRows.push([]);
  } else {
    let idx = 0;
    while (idx < rows.length) {
      const remaining = rows.length - idx;
      if (remaining <= lastPageMaxRows) {
        paginatedRows.push(rows.slice(idx));
        break;
      } else if (remaining <= nonLastPageMaxRows) {
        const keepOnThisPage = Math.max(lastPageMaxRows, remaining - 1);
        paginatedRows.push(rows.slice(idx, idx + keepOnThisPage));
        idx += keepOnThisPage;
      } else {
        paginatedRows.push(rows.slice(idx, idx + nonLastPageMaxRows));
        idx += nonLastPageMaxRows;
      }
    }
  }
  return paginatedRows;
}
