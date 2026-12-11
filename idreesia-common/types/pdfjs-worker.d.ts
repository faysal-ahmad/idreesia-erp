// pdf.js's worker module ships without types. The server hands it to pdf.js as
// globalThis.pdfjsWorker (see business-logic/hr-employees/document-conversion.ts).
declare module 'pdfjs-dist/legacy/build/pdf.worker.js' {
  export const WorkerMessageHandler: unknown;
}
