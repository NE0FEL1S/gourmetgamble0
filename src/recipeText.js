// Cooks typed the amounts ("measurements") and steps of their recipes as free
// text, in every shape: one per line, "- " bullets, sections like "For the
// syrup:" or "Sauce mix" over a "-------" rule, items run together with
// semicolons or full stops, or plain prose. These helpers turn that text into
// something to lay out, without changing what the cook wrote.

const FRACTIONS = '½¼¾⅓⅔⅛⅜⅝⅞';
const NUM = String.raw`[\d${FRACTIONS}]`;
const UNIT = '(?:cups?|tablespoons?|teaspoons?|tbsps?|tsps?|pounds?|lbs?|ounces?|oz|grams?|g|kg|ml|millilit(?:er|re)s?|lit(?:er|re)s?|l|cans?|cloves?|slices?|pinch(?:es)?|bunch(?:es)?|heads?|pieces?|sticks?|stalks?|sprigs?|dash(?:es)?|quarts?|pints?)(?![a-z])';
// "1 ½ lb", "1-1/2 pounds", "2 to 3 teaspoons", "80ml", "2 cans (15 ounces each)"
const QUANTITY = new RegExp(
  String.raw`^(?:about\s+)?${NUM}(?:[\d${FRACTIONS}./,-]|\s(?=${NUM})|\s(?:and|to)\s)*(?:\s*-?\s*${UNIT}(?:\s*\([^)]*\))?)?`,
  'i'
);

const isRule = (line) => /^[-–—_=*\s]{3,}$/.test(line);
const unbullet = (line) => line.replace(/^\s*(?:[-–•*·]\s*)+/, '').trim();

function splitItems(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length > 1) return lines;
  const one = lines[0] || '';
  const bySemicolon = one.split(/\s*;\s*/).filter(Boolean);
  if (bySemicolon.length > 1) return bySemicolon;
  // a full stop followed by a new item; "1-in. pieces" stays whole
  return one.split(/(?<=[a-z)]\.)\s+(?=[A-Z\d½¼¾⅓⅔⅛])/).filter(Boolean);
}

// [{ heading }, { qty, text }, ...]
export function parseMeasurements(text) {
  const items = splitItems(String(text || '').trim());
  const out = [];
  items.forEach((raw, i) => {
    if (isRule(raw)) return;
    const line = unbullet(raw).replace(/\.$/, '');
    if (!line) return;
    const nextIsRule = items[i + 1] !== undefined && isRule(items[i + 1]);
    const looksLikeHeading = (/:$/.test(line) && line.length <= 40) || (nextIsRule && !/\d/.test(line));
    if (looksLikeHeading) {
      out.push({ heading: line.replace(/:$/, '') });
      return;
    }
    const match = line.match(QUANTITY);
    const qty = match ? match[0].trim() : '';
    out.push({ qty, text: line.slice(match ? match[0].length : 0).trim() });
  });
  return out;
}

// steps sometimes carry their own "1." or "Step 1:" in front of the text
export const cleanStep = (step) => String(step).replace(/^\s*(?:step\s*)?\d+\s*[.):-]\s*/i, '').trim();
