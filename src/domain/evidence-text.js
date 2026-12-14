'use strict';

const INVISIBLE_FORMAT_MARKERS = new Map([
  [0x00ad, 'SOFT HYPHEN'],
  [0x061c, 'ARABIC LETTER MARK'],
  [0x200b, 'ZERO WIDTH SPACE'],
  [0x200e, 'LEFT-TO-RIGHT MARK'],
  [0x200f, 'RIGHT-TO-LEFT MARK'],
  [0x202a, 'LEFT-TO-RIGHT EMBEDDING'],
  [0x202b, 'RIGHT-TO-LEFT EMBEDDING'],
  [0x202c, 'POP DIRECTIONAL FORMATTING'],
  [0x202d, 'LEFT-TO-RIGHT OVERRIDE'],
  [0x202e, 'RIGHT-TO-LEFT OVERRIDE'],
  [0x2060, 'WORD JOINER'],
  [0x2066, 'LEFT-TO-RIGHT ISOLATE'],
  [0x2067, 'RIGHT-TO-LEFT ISOLATE'],
  [0x2068, 'FIRST STRONG ISOLATE'],
  [0x2069, 'POP DIRECTIONAL ISOLATE'],
  [0xfeff, 'ZERO WIDTH NO-BREAK SPACE']
]);

function codePointMarker(codePoint, label) {
  return '[U+' + codePoint.toString(16).toUpperCase().padStart(4, '0') + ' ' + label + ']';
}

/**
 * Makes selected invisible formatting and control characters visible before
 * untrusted Jira/Teamwork Graph text is displayed or passed to Rovo.
 * This is display normalization, not HTML sanitization or a prompt-injection
 * detector. ZWJ is intentionally preserved for legitimate emoji sequences.
 */
function sanitizeEvidenceText(value, maxLength = 4000) {
  if (typeof value !== 'string') return '';
  const limit = Number.isSafeInteger(maxLength) && maxLength > 0 ? maxLength : 4000;
  let visible = '';
  let visibleCodePoints = 0;
  let truncated = false;

  for (const character of value) {
    if (visibleCodePoints >= limit) {
      truncated = true;
      break;
    }

    const codePoint = character.codePointAt(0);
    const marker = INVISIBLE_FORMAT_MARKERS.get(codePoint);
    let replacement;
    if (marker) {
      replacement = codePointMarker(codePoint, marker);
    } else if (
      (codePoint >= 0x0000 && codePoint <= 0x0008)
      || codePoint === 0x000b
      || codePoint === 0x000c
      || (codePoint >= 0x000e && codePoint <= 0x001f)
      || codePoint === 0x007f
    ) {
      replacement = codePointMarker(codePoint, 'CONTROL');
    } else {
      replacement = character;
    }

    const replacementLength = Array.from(replacement).length;
    const remaining = limit - visibleCodePoints;
    if (replacementLength > remaining) {
      visible += Array.from(replacement).slice(0, remaining).join('');
      truncated = true;
      break;
    }

    visible += replacement;
    visibleCodePoints += replacementLength;
  }

  return truncated ? visible + '… [truncated]' : visible;
}

module.exports = { sanitizeEvidenceText };
