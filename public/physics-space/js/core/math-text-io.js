/* PhysicsSpace — Math Text IO & Safe Rendering Helper Module
 * Separates bulk text/Markdown filtering and KaTeX safety guards
 * from the large graphing engine in related-fields.js.
 */
(function (global) {
  'use strict';

  // Allowed non-ASCII math symbols in graphing expressions
  const MATH_UNICODE_RE = /[πτθαβγδωφλμσρΔΩ≤≥≠×÷−²³√∫∑∞°]/g;

  function sanitizeExprText(raw) {
    if (raw === null || raw === undefined) return '';
    return String(raw);
  }

  /**
   * Returns true if a trimmed line looks like Markdown, prose, or documentation
   * rather than a graphing expression (e.g. WORKSPACE_GUIDE.md pasted into Import).
   */
  function isMarkdownOrProseLine(rawLine) {
    const t = sanitizeExprText(rawLine).trim();
    if (!t) return true;
    // Comments, Markdown headings, blockquotes, HTML comments
    if (t.startsWith('//') || t.startsWith('#') || t.startsWith('<!--') || t.startsWith('>')) return true;
    // Code fences & horizontal rules (---, ***, ___)
    if (t.startsWith('```') || /^(?:[-*_]\s*){3,}$/.test(t)) return true;
    // Markdown table rows
    if (/^\|.*\|$/.test(t)) return true;
    // Markdown bullet lists (e.g. "- **Lưu:** ...")
    if (/^[-*+]\s+/.test(t)) return true;
    // Numbered prose instructions (e.g. "1. Mở route `#math`.")
    if (/^\d+[.)]\s+/.test(t)) return true;
    // Inline Markdown markers (backticks, bold/italic **)
    if (t.includes('`') || t.includes('**')) return true;
    // Strip allowed math Unicode symbols; reject lines containing prose letters
    // (such as Vietnamese diacritics) or stray '&' outside math expressions.
    const withoutMathSym = t.replace(MATH_UNICODE_RE, '');
    if (/[^\x00-\x7F]/.test(withoutMathSym)) return true;
    if (t.includes('&')) return true;
    return false;
  }

  /**
   * Analyzes multi-line bulk import text and splits valid graphing lines from skipped lines.
   */
  function analyzeBulkExprText(rawText) {
    const rawLines = sanitizeExprText(rawText).split(/\r?\n/);
    const lines = [];
    let skipped = 0;
    let inCodeBlock = false;
    for (const ln of rawLines) {
      const t = ln.trim();
      if (!t) continue;
      if (t.startsWith('```')) {
        inCodeBlock = !inCodeBlock;
        skipped++;
        continue;
      }
      if (inCodeBlock || isMarkdownOrProseLine(t)) {
        skipped++;
        continue;
      }
      lines.push(t);
    }
    return { lines, skipped };
  }

  /**
   * Returns only valid graphing expression lines from bulk text input.
   */
  function parseBulkExprText(rawText) {
    return analyzeBulkExprText(rawText).lines;
  }

  /**
   * Guard before invoking KaTeX: returns false for prose, Markdown, or characters
   * that trigger KaTeX error spans (such as '#', '&', '`', '**') or "undefined".
   */
  function isSafeForKatex(raw) {
    const t = sanitizeExprText(raw).trim();
    if (!t) return false;
    if (t.includes('`') || t.includes('**') || t.includes('#') || t.includes('&')) return false;
    const withoutMathSym = t.replace(MATH_UNICODE_RE, '').replace(/§/g, '');
    if (/[^\x00-\x7F]/.test(withoutMathSym)) return false;
    return true;
  }

  /**
   * Detects whether a KaTeX render produced an error element or literal "undefined"
   * when the original input did not contain "undefined".
   */
  function hasKatexRenderError(el, rawText) {
    if (!el) return true;
    if (el.querySelector && el.querySelector('.katex-error')) return true;
    const orig = sanitizeExprText(rawText).trim();
    if (!orig.includes('undefined') && (el.textContent || '').trim() === 'undefined') {
      return true;
    }
    return false;
  }

  global.MathTextIO = {
    sanitizeExprText,
    isMarkdownOrProseLine,
    analyzeBulkExprText,
    parseBulkExprText,
    isSafeForKatex,
    hasKatexRenderError
  };
})(typeof window !== 'undefined' ? window : this);
