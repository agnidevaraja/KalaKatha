import { triggerNativeBlobOrDataDownload } from '../lib/androidBridge';

/**
 * Context-Aware Exporter Utilities for KalāKathā Admin Portal.
 * Provides browser-native blob downloads and Google Workspace handoffs
 * for both Tabular/Structured telemetry and Long-Form/Written reflections.
 */

export interface WrittenDocumentSection {
  heading: string;
  metadata: Array<{ label: string; value: string }>;
  primaryTitle?: string;
  primaryBody?: string;
  secondaryTitle?: string;
  secondaryBody?: string;
}

export type WrittenExportSection = WrittenDocumentSection;

/**
 * Formats a current timestamp for filenames: YYYY-MM-DD_HH-mm
 */
export function getFormattedExportTimestamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}_${hh}-${min}`;
}

/**
 * Formats a human-readable timestamp for document headers.
 */
export function getReadableExportDate(): string {
  return new Date().toLocaleString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Triggers a browser file download from a Blob, routing through the native Android download bridge when running inside the APK.
 */
function downloadBlob(blob: Blob, filename: string): Promise<void> {
  return triggerNativeBlobOrDataDownload(blob, filename, blob.type || 'application/octet-stream').then(
    (handledNatively) => {
      if (handledNatively) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  );
}

/**
 * Neutralizes spreadsheet formula injection (CSV/TSV injection via `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`,
 * including after leading whitespace) while preserving genuine numeric values.
 */
function neutralizeSpreadsheetFormula(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number') return String(val);
  const str = String(val);
  if (/^[\s\u00A0]*[=+\-@]|^[\t\r\n]/.test(str) && !/^[-+]?\d+(?:\.\d+)?$/.test(str.trim())) {
    return `'${str}`;
  }
  return str;
}

/**
 * Escapes a cell string for CSV output.
 */
function escapeCSVCell(val: unknown): string {
  const safeStr = neutralizeSpreadsheetFormula(val);
  return `"${safeStr.replace(/"/g, '""')}"`;
}

/**
 * TABULAR EXPORTER 1: Download CSV (`text/csv`)
 */
export function exportTabularCSV(
  filenamePrefix: string,
  headers: string[],
  rows: Array<Array<string | number>>
): string {
  const ts = getFormattedExportTimestamp();
  const filename = `${filenamePrefix}_${ts}.csv`;
  const csvLines = [
    headers.map(escapeCSVCell).join(','),
    ...rows.map((r) => r.map(escapeCSVCell).join(',')),
  ];
  // Prepend UTF-8 BOM so Microsoft Excel & Google Sheets preserve diacritics (KalāKathā)
  const csvContent = '\uFEFF' + csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  void downloadBlob(blob, filename).catch((err) => console.warn('[Export] Download failed:', err));
  return filename;
}

function serializeExportValue(_key: string, value: unknown): unknown {
  if (value && typeof value === 'object') {
    const maybeTs = value as { toDate?: () => Date; seconds?: number };
    if (typeof maybeTs.toDate === 'function') {
      return maybeTs.toDate().toISOString();
    }
    if (typeof maybeTs.seconds === 'number' && Object.keys(value).length <= 2) {
      return new Date(maybeTs.seconds * 1000).toISOString();
    }
  }
  return value;
}

/**
 * TABULAR EXPORTER 2: Export JSON (`application/json`)
 */
export function exportTabularJSON(
  filenamePrefix: string,
  datasetNameOrRecords: string | unknown[],
  maybeRecords?: unknown[]
): string {
  const ts = getFormattedExportTimestamp();
  const filename = `${filenamePrefix}_${ts}.json`;
  const datasetName =
    typeof datasetNameOrRecords === 'string' ? datasetNameOrRecords : filenamePrefix;
  const records = Array.isArray(datasetNameOrRecords)
    ? datasetNameOrRecords
    : Array.isArray(maybeRecords)
    ? maybeRecords
    : [];

  const payload = {
    museum: 'KalāKathā Living Archive',
    dataset: datasetName,
    exportedAt: new Date().toISOString(),
    exportedAtReadable: getReadableExportDate(),
    recordCount: records.length,
    records,
  };
  const blob = new Blob([JSON.stringify(payload, serializeExportValue, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  void downloadBlob(blob, filename).catch((err) => console.warn('[Export] Download failed:', err));
  return filename;
}

/**
 * TABULAR EXPORTER 3: Open / Export to Google Sheets
 * Downloads a Google-Sheets-ready CSV, copies tab-separated values to the clipboard
 * for instant paste, and opens a new Google Sheet in a browser tab.
 */
export async function exportTabularGoogleSheets(
  filenamePrefix: string,
  headers: string[],
  rows: Array<Array<string | number>>
): Promise<string> {
  const filename = exportTabularCSV(filenamePrefix, headers, rows);

  // Sanitize newlines/tabs BEFORE formula neutralization so "\n=CMD()" cannot turn into " =CMD()".
  const cleanCell = (cell: unknown): string => {
    const raw = cell === null || cell === undefined ? '' : String(cell);
    return neutralizeSpreadsheetFormula(raw.replace(/[\t\r\n]+/g, ' '));
  };
  const tsvLines = [
    headers.map(cleanCell).join('\t'),
    ...rows.map((r) => r.map(cleanCell).join('\t')),
  ];
  try {
    await navigator.clipboard.writeText(tsvLines.join('\n'));
  } catch {
    // clipboard may be restricted in some contexts
  }

  const popup = window.open('https://docs.google.com/spreadsheets/create', '_blank', 'noopener,noreferrer');
  if (!popup) {
    return `${filename} (saved; pop-up was blocked, paste into a new Sheet)`;
  }
  return filename;
}

/**
 * Helper: Builds clean Markdown text from long-form written sections.
 */
export function buildWrittenMarkdown(
  documentTitle: string,
  documentSubtitle: string,
  sections: WrittenDocumentSection[]
): string {
  const lines: string[] = [
    `# ${documentTitle}`,
    `*${documentSubtitle}*`,
    `**Exported:** ${getReadableExportDate()} | **Total Entries:** ${sections.length}`,
    '',
    '---',
    '',
  ];

  sections.forEach((sec, idx) => {
    lines.push(`## ${idx + 1}. ${sec.heading}`);
    sec.metadata.forEach((m) => {
      lines.push(`- **${m.label}:** ${m.value}`);
    });
    lines.push('');
    if (sec.primaryBody) {
      if (sec.primaryTitle) {
        lines.push(`### ${sec.primaryTitle}`);
      }
      lines.push(`> ${sec.primaryBody.replace(/\n/g, '\n> ')}`);
      lines.push('');
    }
    if (sec.secondaryBody) {
      if (sec.secondaryTitle) {
        lines.push(`### ${sec.secondaryTitle}`);
      }
      lines.push(sec.secondaryBody);
      lines.push('');
    }
    lines.push('---');
    lines.push('');
  });

  return lines.join('\n');
}

/**
 * Helper: Escapes HTML special characters.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Helper: Builds structured Word / Google Docs HTML document.
 */
function buildWrittenHTMLDocument(
  documentTitle: string,
  documentSubtitle: string,
  sections: WrittenDocumentSection[]
): string {
  const entriesHtml = sections
    .map((sec, idx) => {
      const metaRows = sec.metadata
        .map(
          (m) =>
            `<tr><td style="padding:3px 10px 3px 0;font-weight:bold;color:#6E261A;font-size:10.5pt;width:160px;">${escapeHtml(
              m.label
            )}</td><td style="padding:3px 0;font-size:10.5pt;color:#222;">${escapeHtml(
              m.value
            )}</td></tr>`
        )
        .join('');

      const primaryHtml = sec.primaryBody
        ? `<div style="margin-top:10px;">
            ${
              sec.primaryTitle
                ? `<div style="font-size:10pt;font-weight:bold;text-transform:uppercase;letter-spacing:0.06em;color:#7A3A2E;margin-bottom:4px;">${escapeHtml(
                    sec.primaryTitle
                  )}</div>`
                : ''
            }
            <blockquote style="margin:0;padding:10px 14px;border-left:3px solid #B33925;background-color:#FAF6EE;font-style:italic;color:#181513;">
              ${escapeHtml(sec.primaryBody).replace(/\n/g, '<br/>')}
            </blockquote>
          </div>`
        : '';

      const secondaryHtml = sec.secondaryBody
        ? `<div style="margin-top:10px;">
            ${
              sec.secondaryTitle
                ? `<div style="font-size:10pt;font-weight:bold;text-transform:uppercase;letter-spacing:0.06em;color:#555;margin-bottom:4px;">${escapeHtml(
                    sec.secondaryTitle
                  )}</div>`
                : ''
            }
            <p style="margin:0;font-size:11pt;line-height:1.55;color:#222;">
              ${escapeHtml(sec.secondaryBody).replace(/\n/g, '<br/>')}
            </p>
          </div>`
        : '';

      return `
        <div style="margin-bottom:24px;padding-bottom:18px;border-bottom:1px solid #E0D7C7;">
          <h2 style="font-family:Georgia,serif;font-size:15pt;color:#181513;margin:0 0 8px 0;">
            ${idx + 1}. ${escapeHtml(sec.heading)}
          </h2>
          <table style="border-collapse:collapse;margin-bottom:8px;">
            <tbody>${metaRows}</tbody>
          </table>
          ${primaryHtml}
          ${secondaryHtml}
        </div>
      `;
    })
    .join('\n');

  return `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(documentTitle)}</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:DoNotOptimizeForBrowser/>
          </w:WordDocument>
        </xml>
        <![endif]-->
      </head>
      <body style="font-family:Georgia,serif;color:#181513;line-height:1.6;max-width:740px;margin:32px auto;padding:0 16px;">
        <div style="border-bottom:2px solid #B33925;padding-bottom:14px;margin-bottom:24px;">
          <div style="font-size:9pt;text-transform:uppercase;letter-spacing:0.12em;color:#B33925;font-weight:bold;">
            KalāKathā Curatorial Archive
          </div>
          <h1 style="font-family:Georgia,serif;font-size:22pt;margin:4px 0 6px 0;color:#181513;">
            ${escapeHtml(documentTitle)}
          </h1>
          <p style="margin:0;font-style:italic;font-size:11pt;color:#555;">
            ${escapeHtml(documentSubtitle)}
          </p>
          <p style="margin:6px 0 0 0;font-size:9.5pt;color:#666;">
            Exported on ${escapeHtml(getReadableExportDate())} • Total Records: ${sections.length}
          </p>
        </div>
        ${entriesHtml}
      </body>
    </html>
  `;
}

/**
 * DOCUMENT EXPORTER 1: Download Word Document (HTML-formatted `.doc` readable by Word & Google Docs)
 */
export function exportWrittenWordDoc(
  filenamePrefix: string,
  documentTitle: string,
  documentSubtitle: string,
  sections: WrittenDocumentSection[]
): string {
  const ts = getFormattedExportTimestamp();
  const filename = `${filenamePrefix}_${ts}.doc`;
  const htmlDoc = buildWrittenHTMLDocument(documentTitle, documentSubtitle, sections);
  const blob = new Blob(['\uFEFF', htmlDoc], {
    type: 'application/msword;charset=utf-8;',
  });
  void downloadBlob(blob, filename).catch((err) => console.warn('[Export] Download failed:', err));
  return filename;
}

/**
 * DOCUMENT EXPORTER 2: Export Plain Text / Markdown (`.md`)
 */
export function exportWrittenMarkdown(
  filenamePrefix: string,
  documentTitle: string,
  documentSubtitle: string,
  sections: WrittenDocumentSection[]
): string {
  const ts = getFormattedExportTimestamp();
  const filename = `${filenamePrefix}_${ts}.md`;
  const md = buildWrittenMarkdown(documentTitle, documentSubtitle, sections);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
  void downloadBlob(blob, filename).catch((err) => console.warn('[Export] Download failed:', err));
  return filename;
}

/**
 * DOCUMENT EXPORTER 3: Export to Google Docs
 * Copies rich HTML & plain text to the clipboard so it pastes with full headings/formatting
 * into Google Docs, downloads a backup document, and opens `docs.google.com/document/create`.
 */
export async function exportWrittenGoogleDocs(
  filenamePrefix: string,
  documentTitle: string,
  documentSubtitle: string,
  sections: WrittenDocumentSection[]
): Promise<string> {
  const htmlDoc = buildWrittenHTMLDocument(documentTitle, documentSubtitle, sections);
  const plainMd = buildWrittenMarkdown(documentTitle, documentSubtitle, sections);

  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      const htmlBlob = new Blob([htmlDoc], { type: 'text/html' });
      const textBlob = new Blob([plainMd], { type: 'text/plain' });
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': htmlBlob,
          'text/plain': textBlob,
        }),
      ]);
    } else {
      await navigator.clipboard?.writeText(plainMd);
    }
  } catch {
    try {
      await navigator.clipboard?.writeText(plainMd);
    } catch {
      // ignore clipboard fallback error
    }
  }

  const filename = exportWrittenWordDoc(
    filenamePrefix,
    documentTitle,
    documentSubtitle,
    sections
  );

  const popup = window.open('https://docs.google.com/document/create', '_blank', 'noopener,noreferrer');
  if (!popup) {
    return `${filename} (saved; pop-up was blocked, paste into a new Doc)`;
  }
  return filename;
}

