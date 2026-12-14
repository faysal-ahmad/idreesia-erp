// Picks the fields of a Pakistani CNIC (the smart card and the older green card share the
// layout) out of OCR'd text lines. Each field's value is printed on the line below its English
// label, roughly left-aligned with it: "Name", "Father Name" (or "Husband Name"), "Gender",
// "Identity Number", "Date of Birth", "Date of Issue", "Date of Expiry".

export interface OcrTextLine {
  text: string;
  confidence: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface IdCardFields {
  // As printed: 12345-1234567-1.
  identityNumber: string | null;
  name: string | null;
  fatherName: string | null;
  husbandName: string | null;
  // 'M', 'F' or 'X'.
  gender: string | null;
  // ISO dates, YYYY-MM-DD.
  dateOfBirth: string | null;
  dateOfIssue: string | null;
  dateOfExpiry: string | null;
}

const LABELS = {
  name: /^name\b/i,
  fatherName: /^father'?s?\s*name\b/i,
  husbandName: /^husband'?s?\s*name\b/i,
  gender: /^gender\b/i,
  identityNumber: /^identity\s*(number|no)\b/i,
  dateOfBirth: /^date\s*of\s*birth\b/i,
  dateOfIssue: /^date\s*of\s*issue\b/i,
  dateOfExpiry: /^date\s*of\s*expiry\b/i,
};
const ANY_LABEL = /^(country\s*of\s*stay|holder'?s?\s*signature)\b/i;

type LabelKey = keyof typeof LABELS;

// Each label's letters, for matching a label OCR misread by a letter or two ("Country f Stay",
// "Date of fissue"), which the patterns above miss.
const LABEL_LETTERS: Record<LabelKey, string> = {
  name: 'name',
  fatherName: 'fathername',
  husbandName: 'husbandname',
  gender: 'gender',
  identityNumber: 'identitynumber',
  dateOfBirth: 'dateofbirth',
  dateOfIssue: 'dateofissue',
  dateOfExpiry: 'dateofexpiry',
};
const OTHER_LABEL_LETTERS = ['countryofstay', 'holderssignature'];

// A value line's middle must be below the label's middle, and within this many label heights of it.
const MAX_VALUE_DISTANCE = 4;
// ...and start within this many label heights of the label's left edge.
const MAX_VALUE_INDENT = 3;

// 13 digits, grouped 5-7-1 on the card. OCR may drop or misread a dash, or add spaces.
const CNIC_PATTERN = /(?<!\d)(\d{5})\s*[-–—~]?\s*(\d{7})\s*[-–—~]?\s*(\d)(?!\d)/;
const DATE_PATTERN = /(?<!\d)(\d{1,2})\s*[.\-/,]\s*(\d{1,2})\s*[.\-/,]\s*(\d{4})(?!\d)/;

const letters = (text: string) => text.toLowerCase().replace(/[^a-z]/g, '');

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    previous = current;
  }
  return previous[b.length];
}

// How many letters a label may be misread by: none for short ones ("Name"), which a value could
// otherwise pass for, and about one in six for the rest.
const labelTolerance = (word: string) => (word.length <= 4 ? 0 : Math.max(1, Math.floor(word.length / 6)));

// Whether a whole line reads as the label, allowing for a misread letter or two.
const readsAs = (text: string, word: string) =>
  editDistance(letters(text), word) <= labelTolerance(word);

const cleanText = (text: string) => text.replace(/\s+/g, ' ').trim();
const stripLabelPunctuation = (text: string) =>
  cleanText(text).replace(/^[^A-Za-z]+/, '');

const isLabel = (line: OcrTextLine) => {
  const text = stripLabelPunctuation(line.text);
  return (
    ANY_LABEL.test(text) ||
    Object.values(LABELS).some(pattern => pattern.test(text)) ||
    [...Object.values(LABEL_LETTERS), ...OTHER_LABEL_LETTERS].some(word => readsAs(text, word))
  );
};

/**
 * Whether the line is the given label: the value printed after it on the same line ('' when
 * there is none), or null when it isn't the label.
 */
function matchLabel(line: OcrTextLine, key: LabelKey): string | null {
  const text = stripLabelPunctuation(line.text);
  if (LABELS[key].test(text)) {
    return text.replace(LABELS[key], '').replace(/^[\s:.\-]+/, '');
  }
  return readsAs(text, LABEL_LETTERS[key]) ? '' : null;
}

const middle = (line: OcrTextLine) => line.y + line.height / 2;

/**
 * Returns the value printed for a label: either after it on the same line
 * ("Name: Ali Khan") or on the nearest line below it.
 */
function findLabelValue(lines: OcrTextLine[], key: LabelKey): string | null {
  let label: OcrTextLine | undefined;
  let inline: string | null = null;
  for (const line of lines) {
    inline = matchLabel(line, key);
    if (inline != null) {
      label = line;
      break;
    }
  }
  if (!label) return null;
  if (inline) return cleanText(inline);

  // Lines are compared by their middles: a value's box can start above its label's middle when
  // the boxes are tall (a tilted or blurred photo), though the value is still below the label.
  const labelMiddle = middle(label);
  const below = lines
    .filter(
      line =>
        line !== label &&
        !isLabel(line) &&
        middle(line) > labelMiddle &&
        middle(line) - labelMiddle < label.height * MAX_VALUE_DISTANCE &&
        Math.abs(line.x - label.x) < label.height * MAX_VALUE_INDENT
    )
    .sort((a, b) => middle(a) - middle(b));
  return below.length > 0 ? cleanText(below[0].text) : null;
}

export function parseIdentityNumber(text: string | null): string | null {
  const match = text?.match(CNIC_PATTERN);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

// Cards print dates day first: 31.07.2006.
export function parseCardDate(text: string | null): string | null {
  const match = text?.match(DATE_PATTERN);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${match[3]}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseGender(text: string | null): string | null {
  const value = text?.trim().toUpperCase();
  return value && /^[MFX]$/.test(value) ? value : null;
}

// Names keep letters, spaces and the punctuation names use; OCR noise around them is dropped.
function parseName(text: string | null): string | null {
  if (!text) return null;
  const name = cleanText(text.replace(/[^A-Za-z .'-]/g, ' ')).replace(/^[ .'-]+|[ .'-]+$/g, '');
  return name || null;
}

/**
 * Extracts the CNIC fields from text lines read off the front of the card.
 * A field that can't be found is null; the caller should let the user check
 * and correct every value.
 */
export function extractIdCardFields(lines: OcrTextLine[]): IdCardFields {
  // Prefer the number under its label; fall back to any 5-7-1 number on the card (the label
  // may be unreadable).
  const identityNumber =
    parseIdentityNumber(findLabelValue(lines, 'identityNumber')) ??
    lines.map(line => parseIdentityNumber(line.text)).find(Boolean) ??
    null;

  return {
    identityNumber,
    name: parseName(findLabelValue(lines, 'name')),
    fatherName: parseName(findLabelValue(lines, 'fatherName')),
    husbandName: parseName(findLabelValue(lines, 'husbandName')),
    gender: parseGender(findLabelValue(lines, 'gender')),
    dateOfBirth: parseCardDate(findLabelValue(lines, 'dateOfBirth')),
    dateOfIssue: parseCardDate(findLabelValue(lines, 'dateOfIssue')),
    dateOfExpiry: parseCardDate(findLabelValue(lines, 'dateOfExpiry')),
  };
}
