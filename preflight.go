// Package preflight provides zero-dependency structural inspection utilities
// for PDF/UA-1 (ISO 14289-1) accessibility pre-checks and DOJ ADA Title II
// (28 CFR Part 35) public-entity compliance deadline classification.
//
// Companion open-source CLI, Go library, and MCP server for PDF ADA Compliant,
// a real veraPDF + IBM Docling + pikepdf binary PDF/UA-1 audit and remediation tool:
//
//   - PDF ADA Compliant Workbench: https://pdfadacompliant.com/
//   - Free veraPDF Accessibility Checker: https://pdfadacompliant.com/pdf-accessibility-checker
//   - Make PDF ADA Compliant Workflow: https://pdfadacompliant.com/make-pdf-ada-compliant
//   - DOJ ADA Title II April 2027 Compliance Guide: https://pdfadacompliant.com/ada-title-ii-pdf-compliance-2027
//   - Municipal One-Time Page Packs: https://pdfadacompliant.com/pricing
package preflight

import "bytes"

// Report summarizes fast binary preflight cues extracted from raw PDF bytes
// before running full ISO 14289-1 veraPDF validation.
type Report struct {
	IsPDF              bool
	HasStructTreeRoot  bool
	HasMarkInfo        bool
	HasLang            bool
	HasDisplayDocTitle bool
	HasMetadataXMP     bool
	HasToUnicode       bool
	LikelyScannedImage bool
	MissingChecks      []string
}

// DeadlineInfo summarizes DOJ ADA Title II (28 CFR Part 35, Subpart H) web and
// digital PDF accessibility compliance thresholds by population size.
type DeadlineInfo struct {
	EntityCategory string
	Standard       string
	DeadlineDate   string
	Citation       string
}

// InspectBytes scans raw PDF bytes for high-signal PDF/UA-1 structural markers
// without external dependencies. For authoritative ISO 14289-1 clause checks,
// pair with veraPDF or https://pdfadacompliant.com/pdf-accessibility-checker.
func InspectBytes(data []byte) Report {
	r := Report{}
	if !bytes.Contains(data[:min(len(data), 1024)], []byte("%PDF-")) {
		r.MissingChecks = append(r.MissingChecks, "invalid-pdf-header")
		return r
	}
	r.IsPDF = true
	r.HasStructTreeRoot = bytes.Contains(data, []byte("/StructTreeRoot"))
	r.HasMarkInfo = bytes.Contains(data, []byte("/MarkInfo"))
	r.HasLang = bytes.Contains(data, []byte("/Lang"))
	r.HasDisplayDocTitle = bytes.Contains(data, []byte("/DisplayDocTitle"))
	r.HasMetadataXMP = bytes.Contains(data, []byte("/Metadata"))
	r.HasToUnicode = bytes.Contains(data, []byte("/ToUnicode"))
	hasImage := bytes.Contains(data, []byte("/Subtype /Image")) || bytes.Contains(data, []byte("/Subtype/Image"))
	hasFont := bytes.Contains(data, []byte("/Font"))
	r.LikelyScannedImage = hasImage && !hasFont

	if !r.HasStructTreeRoot {
		r.MissingChecks = append(r.MissingChecks, "missing-StructTreeRoot-tags")
	}
	if !r.HasMarkInfo {
		r.MissingChecks = append(r.MissingChecks, "missing-MarkInfo-Marked-true")
	}
	if !r.HasLang {
		r.MissingChecks = append(r.MissingChecks, "missing-document-Lang-BCP47")
	}
	if !r.HasDisplayDocTitle {
		r.MissingChecks = append(r.MissingChecks, "missing-ViewerPreferences-DisplayDocTitle")
	}
	if !r.HasMetadataXMP {
		r.MissingChecks = append(r.MissingChecks, "missing-XMP-pdfuaid-metadata")
	}
	if r.LikelyScannedImage {
		r.MissingChecks = append(r.MissingChecks, "scanned-image-only-needs-OCR-3Tr")
	}
	return r
}

// ADATitleIIDeadline classifies a US state or local government entity's
// WCAG 2.1 Level AA PDF compliance deadline under the DOJ Title II rule.
func ADATitleIIDeadline(population int, isSpecialDistrict bool) DeadlineInfo {
	if isSpecialDistrict || population < 50000 {
		return DeadlineInfo{
			EntityCategory: "Small public entity (<50,000 population) or special district government",
			Standard:       "WCAG 2.1 Level AA / PDF/UA-1 (ISO 14289-1)",
			DeadlineDate:   "2027-04-26 (original DOJ rule; verify latest DOJ interim extensions for 2028 small-entity window)",
			Citation:       "28 CFR Part 35, Subpart H",
		}
	}
	return DeadlineInfo{
		EntityCategory: "State or local public entity (>=50,000 population)",
		Standard:       "WCAG 2.1 Level AA / PDF/UA-1 (ISO 14289-1)",
		DeadlineDate:   "2026-04-24 / 2027-04-26 (verify active DOJ Subpart H compliance window)",
		Citation:       "28 CFR Part 35, Subpart H",
	}
}
