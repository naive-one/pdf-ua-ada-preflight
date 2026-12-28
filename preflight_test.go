package preflight

import "testing"

func TestInspectMinimalUntaggedPDF(t *testing.T) {
	sample := []byte("%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n")
	r := InspectBytes(sample)
	if !r.IsPDF {
		t.Fatal("expected valid PDF header")
	}
	if r.HasStructTreeRoot {
		t.Fatal("expected missing StructTreeRoot")
	}
	if len(r.MissingChecks) < 4 {
		t.Fatalf("expected >=4 missing checks, got %d", len(r.MissingChecks))
	}
}

func TestInspectTaggedPDF(t *testing.T) {
	sample := []byte("%PDF-1.7\n<< /StructTreeRoot 2 0 R /MarkInfo << /Marked true >> /Lang (en-US) /ViewerPreferences << /DisplayDocTitle true >> /Metadata 3 0 R /Font <<>> /ToUnicode 4 0 R >>")
	r := InspectBytes(sample)
	if len(r.MissingChecks) != 0 {
		t.Fatalf("expected 0 missing checks, got %v", r.MissingChecks)
	}
}
