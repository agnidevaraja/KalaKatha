import {
  exportTabularCSV,
  exportTabularGoogleSheets,
  exportTabularJSON,
  exportWrittenGoogleDocs,
  exportWrittenMarkdown,
  exportWrittenWordDoc,
  type WrittenExportSection,
} from '../../utils/adminExporters';
import type { ExportChoice } from './AdminParts';

type Row = Array<string | number>;

/** Tables: everything in the collection is read when the export starts, not only what is on the screen. */
export function tableExports<T extends object>(
  file: string,
  headers: string[],
  read: () => Promise<T[]>,
  toRow: (item: T) => Row
): ExportChoice[] {
  return [
    {
      label: 'Table (CSV)',
      run: async () => void exportTabularCSV(file, headers, (await read()).map(toRow)),
    },
    {
      label: 'Google Sheets',
      run: async () => void (await exportTabularGoogleSheets(file, headers, (await read()).map(toRow))),
    },
    { label: 'Complete data (JSON)', run: async () => void exportTabularJSON(file, await read()) },
  ];
}

/** Texts to read or print. */
export function textExports<T>(
  file: string,
  title: string,
  subtitle: string,
  read: () => Promise<T[]>,
  toSection: (item: T, index: number) => WrittenExportSection
): ExportChoice[] {
  const sections = async () => (await read()).map(toSection);
  return [
    {
      label: 'Word document',
      run: async () => void exportWrittenWordDoc(file, title, subtitle, await sections()),
    },
    {
      label: 'Google Docs',
      run: async () => void (await exportWrittenGoogleDocs(file, title, subtitle, await sections())),
    },
    {
      label: 'Plain text (Markdown)',
      run: async () => void exportWrittenMarkdown(file, title, subtitle, await sections()),
    },
  ];
}
