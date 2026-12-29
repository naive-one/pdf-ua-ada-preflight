# pdf-ua-ada-preflight

Zero-dependency Go library, Node.js CLI, and Model Context Protocol (MCP) server for fast local PDF/UA-1 (ISO 14289-1) structural preflight checks (`/StructTreeRoot`, `/MarkInfo`, `/Lang`, `/DisplayDocTitle`, `/Metadata`, `/ToUnicode`, scanned image detection) and DOJ ADA Title II (28 CFR Part 35) public-entity compliance checklists.

Built as an open-source engineering companion to **[PDF ADA Compliant](https://pdfadacompliant.com/)** — an online `veraPDF 1.30.4` diagnostic checker and `IBM Docling` + `pikepdf` binary PDF/UA-1 remediation service with zero-subscription one-time page packs.

## Online Audit & Compliance Guides

- [PDF ADA Compliant Workbench](https://pdfadacompliant.com/) — Upload a PDF for free `veraPDF` ISO 14289-1 diagnostics and human-in-the-loop PDF/UA-1 remediation
- [Free PDF Accessibility Checker](https://pdfadacompliant.com/pdf-accessibility-checker) — Inspect real failed `veraPDF` rules without creating an account
- [Make PDF ADA Compliant Workflow](https://pdfadacompliant.com/make-pdf-ada-compliant) — End-to-end tagging, table header scoping, font embedding, and 300 DPI visual fidelity verification
- [DOJ ADA Title II 2027 PDF Compliance Guide](https://pdfadacompliant.com/ada-title-ii-pdf-compliance-2027) — Public entity timelines, narrow archive exceptions, and remediation triage
- [One-Time Page Packs & Municipal Receipts](https://pdfadacompliant.com/pricing) — Never-expiring page packs with itemized reimbursement receipts

## CLI Usage

```bash
node cli.mjs inspect ./sample.pdf
node cli.mjs deadline 28000
```

## Go Library

```go
import "github.com/naive-one/pdf-ua-ada-preflight"

report := preflight.InspectBytes(pdfBytes)
info := preflight.ADATitleIIDeadline(28000, false)
```

## MCP Server (stdio)

Run `node mcp-server.mjs` or register `mcp.json` in any MCP client to expose `inspect_pdf_structure` and `pdf_ua_checklist`.

## Documentation & Reference Mirrors

- Static Reference: https://naive-one.github.io/pdf-ua-ada-preflight/
- Go Package Docs: https://pkg.go.dev/github.com/naive-one/pdf-ua-ada-preflight

## License

MIT License — see [LICENSE](LICENSE).
- Quick Reference (Telegraph): https://telegra.ph/ISO-14289-1-PDFUA-1--DOJ-ADA-Title-II-2027-Structural-Preflight-Checklist-12-28
- Engineering Blog (Mataroa): https://pdfadacompliant.mataroa.blog/blog/binary-pdfua-1-iso-14289-1-remediation-for-doj-ada-title-ii-municipal-pdfs/

- Glama MCP listing: https://glama.ai/mcp/servers/naive-one/pdf-ua-ada-preflight
- Read the Docs: https://pdf-ua-ada-preflight.readthedocs.io/en/latest/
- Website Launches record: https://websitelaunches.com/site/pdfadacompliant.com
