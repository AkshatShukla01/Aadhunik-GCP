// Real-time Indian Numbering System Converter (English & Hindi Devanagari)

const ONES_EN = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen'
];

const TENS_EN = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
];

function convertChunkEn(n) {
  if (n === 0) return '';
  if (n < 20) return ONES_EN[n];
  if (n < 100) return TENS_EN[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ONES_EN[n % 10] : '');
  return ONES_EN[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convertChunkEn(n % 100) : '');
}

export function numberToWordsEn(amount) {
  const num = Math.floor(Number(amount) || 0);
  if (num === 0) return 'Zero Rupees Only';

  let result = '';
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;

  if (crore > 0) result += convertChunkEn(crore) + ' Crore ';
  if (lakh > 0) result += convertChunkEn(lakh) + ' Lakh ';
  if (thousand > 0) result += convertChunkEn(thousand) + ' Thousand ';
  if (remainder > 0) result += convertChunkEn(remainder);

  return result.trim() + ' Rupees Only';
}

const WORDS_HI = [
  'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ',
  'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
  'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
  'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
  'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
  'पचास', 'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
  'साठ', 'इकसठ', 'बासठ', 'तिरेसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर',
  'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
  'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी',
  'नब्बे', 'इक्यानबे', 'बानबे', 'तिरानबे', 'चौरानबे', 'पचानबे', 'छियानबे', 'सत्तानबे', 'अट्ठानबे', 'निन्यानबे'
];

function convertBelowThousandHi(n) {
  if (n === 0) return '';
  let str = '';
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  if (hundreds > 0) {
    str += WORDS_HI[hundreds] + ' सौ ';
  }
  if (rem > 0) {
    str += WORDS_HI[rem];
  }
  return str.trim();
}

export function numberToWordsHi(amount) {
  const num = Math.floor(Number(amount) || 0);
  if (num === 0) return 'शून्य रुपये मात्र';

  let result = '';
  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;

  if (crore > 0) result += convertBelowThousandHi(crore) + ' करोड़ ';
  if (lakh > 0) result += convertBelowThousandHi(lakh) + ' लाख ';
  if (thousand > 0) result += convertBelowThousandHi(thousand) + ' हज़ार ';
  if (remainder > 0) result += convertBelowThousandHi(remainder);

  return result.trim() + ' रुपये मात्र';
}
