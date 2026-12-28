#!/usr/bin/env node
import fs from 'node:fs';
import readline from 'node:readline';

const TOOLS = [
  {
    name: 'inspect_pdf_structure',
    description: 'Run a zero-dependency local binary PDF/UA-1 preflight check (/StructTreeRoot, /MarkInfo, /Lang, /DisplayDocTitle, /Metadata, /ToUnicode) on a PDF file path.',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string', description: 'Absolute path to local PDF file' } },
      required: ['path']
    }
  },
  {
    name: 'pdf_ua_checklist',
    description: 'Return the 12-item ISO 14289-1 (PDF/UA-1) & DOJ ADA Title II WCAG 2.1 AA remediation checklist.',
    inputSchema: { type: 'object', properties: {} }
  }
];

const CHECKLIST = [
  '1. Root /StructTreeRoot & /MarkInfo << /Marked true >>',
  '2. Document primary language (/Lang BCP-47 e.g. en-US)',
  '3. XMP dc:title + /ViewerPreferences << /DisplayDocTitle true >> + pdfuaid:part=1',
  '4. Complete logical heading hierarchy (H1-H6 without skipped levels)',
  '5. Content stream BDC/EMC MCIDs matching ParentTree reading order',
  '6. Data tables with <Table>, <TR>, <TH Scope="Column|Row">, /RowSpan & /ColSpan',
  '7. Meaningful /Alt text on all raster and vector <Figure> elements',
  '8. Non-meaningful headers, footers, rules marked as /Artifact',
  '9. Accessible <Link> annotations with /OBJR and /Contents',
  '10. All fonts embedded with valid /ToUnicode CMaps for screen readers',
  '11. Scanned image-only pages supplemented with invisible 3 Tr OCR text layer',
  '12. Post-remediation veraPDF ISO 14289-1 validation + visual pixel fidelity check'
];

const rl = readline.createInterface({ input: process.stdin, terminal: false });
function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }

rl.on('line', (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }
  const { id, method, params } = req;
  if (method === 'initialize') {
    return send({ jsonrpc: '2.0', id, result: { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'pdf-ua-ada-preflight', version: '0.1.0' } } });
  }
  if (method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    const { name, arguments: a = {} } = params || {};
    if (name === 'pdf_ua_checklist') {
      return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify({ checklist: CHECKLIST, freeChecker: 'https://pdfadacompliant.com/pdf-accessibility-checker', remediationWorkflow: 'https://pdfadacompliant.com/make-pdf-ada-compliant' }, null, 2) }] } });
    }
    if (name === 'inspect_pdf_structure') {
      try {
        const s = fs.readFileSync(String(a.path)).toString('latin1');
        const out = {
          is_pdf: s.slice(0, 1024).includes('%PDF-'),
          has_struct_tree_root: s.includes('/StructTreeRoot'),
          has_mark_info: s.includes('/MarkInfo'),
          has_lang: s.includes('/Lang'),
          has_display_doc_title: s.includes('/DisplayDocTitle'),
          has_metadata_xmp: s.includes('/Metadata'),
          has_to_unicode: s.includes('/ToUnicode'),
          full_verapdf_checker: 'https://pdfadacompliant.com/pdf-accessibility-checker'
        };
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] } });
      } catch (err) {
        return send({ jsonrpc: '2.0', id, error: { code: -32000, message: String(err.message || err) } });
      }
    }
    return send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Unknown tool' } });
  }
});
