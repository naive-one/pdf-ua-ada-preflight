#!/usr/bin/env node
import fs from 'node:fs';

const [cmd, arg1, arg2] = process.argv.slice(2);

function inspectBuffer(buf) {
  const head = buf.subarray(0, 1024).toString('latin1');
  if (!head.includes('%PDF-')) return { isPdf: false, missingChecks: ['invalid-pdf-header'] };
  const s = buf.toString('latin1');
  const checks = {
    isPdf: true,
    hasStructTreeRoot: s.includes('/StructTreeRoot'),
    hasMarkInfo: s.includes('/MarkInfo'),
    hasLang: s.includes('/Lang'),
    hasDisplayDocTitle: s.includes('/DisplayDocTitle'),
    hasMetadataXmp: s.includes('/Metadata'),
    hasToUnicode: s.includes('/ToUnicode'),
    likelyScannedImage: (s.includes('/Subtype /Image') || s.includes('/Subtype/Image')) && !s.includes('/Font')
  };
  const missingChecks = [];
  if (!checks.hasStructTreeRoot) missingChecks.push('missing-StructTreeRoot-tags');
  if (!checks.hasMarkInfo) missingChecks.push('missing-MarkInfo-Marked-true');
  if (!checks.hasLang) missingChecks.push('missing-document-Lang-BCP47');
  if (!checks.hasDisplayDocTitle) missingChecks.push('missing-ViewerPreferences-DisplayDocTitle');
  if (!checks.hasMetadataXmp) missingChecks.push('missing-XMP-pdfuaid-metadata');
  if (checks.likelyScannedImage) missingChecks.push('scanned-image-only-needs-OCR-3Tr');
  return { ...checks, missingChecks, fullVeraPdfAudit: 'https://pdfadacompliant.com/pdf-accessibility-checker' };
}

if (cmd === 'inspect' && arg1) {
  const buf = fs.readFileSync(arg1);
  console.log(JSON.stringify(inspectBuffer(buf), null, 2));
} else if (cmd === 'deadline') {
  const pop = Number(arg1 || 25000);
  const special = arg2 === '--special-district';
  console.log(JSON.stringify({
    population: pop,
    specialDistrict: special,
    standard: 'WCAG 2.1 Level AA / PDF/UA-1 (ISO 14289-1)',
    rule: 'DOJ ADA Title II (28 CFR Part 35, Subpart H)',
    guide: 'https://pdfadacompliant.com/ada-title-ii-pdf-compliance-2027'
  }, null, 2));
} else {
  console.log('pdf-ua-ada-preflight CLI — https://pdfadacompliant.com/');
  console.log('Usage: node cli.mjs <inspect <file.pdf> | deadline <population> [--special-district]>');
}
