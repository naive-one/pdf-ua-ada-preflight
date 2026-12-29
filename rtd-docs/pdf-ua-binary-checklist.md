# ISO 14289-1 Binary Structural Checklist

Screen readers and `veraPDF` rely on explicit PDF dictionary structures rather than visual layout alone:

1. `/StructTreeRoot` and `/MarkInfo << /Marked true >>` present in the document catalog.
2. Document BCP-47 `/Lang` tag and `/ViewerPreferences << /DisplayDocTitle true >>`.
3. Embedded font subsets with valid `/ToUnicode` CMaps so assistive tech reads real Unicode text.
4. Logical heading hierarchy (`H1`–`H6`), table header scopes (`<TH Scope>`), and `<Figure /Alt>` or `/Artifact` marks on vector Form XObjects.

Run a full browser-based `veraPDF` clause audit at [pdfadacompliant.com/pdf-accessibility-checker](https://pdfadacompliant.com/pdf-accessibility-checker).
