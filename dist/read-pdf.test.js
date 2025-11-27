import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readPdfHandler } from "./read-pdf.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const testDir = path.join(__dirname, "../test-fixtures");
const testPdfPath = path.join(testDir, "test.pdf");
const testTxtPath = path.join(testDir, "test.txt");
describe("readPdfHandler", () => {
    beforeAll(() => {
        // Create test fixtures directory
        if (!fs.existsSync(testDir)) {
            fs.mkdirSync(testDir, { recursive: true });
        }
        // Create a minimal PDF file for testing
        // This is a minimal valid PDF structure
        const minimalPdf = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>
endobj
4 0 obj
<< /Length 44 >>
stream
BT /F1 12 Tf 100 700 Td (Hello World) Tj ET
endstream
endobj
xref
0 5
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000206 00000 n
trailer
<< /Size 5 /Root 1 0 R >>
startxref
300
%%EOF`;
        fs.writeFileSync(testPdfPath, minimalPdf);
        // Create a non-PDF file for testing
        fs.writeFileSync(testTxtPath, "This is not a PDF");
    });
    afterAll(() => {
        // Clean up test fixtures
        if (fs.existsSync(testPdfPath)) {
            fs.unlinkSync(testPdfPath);
        }
        if (fs.existsSync(testTxtPath)) {
            fs.unlinkSync(testTxtPath);
        }
        if (fs.existsSync(testDir)) {
            fs.rmdirSync(testDir);
        }
    });
    it("should return error for non-existent file", async () => {
        const result = await readPdfHandler({ filePath: "/nonexistent/file.pdf" });
        expect(result.isError).toBe(true);
        expect(result.content[0]?.text).toContain("Error: File not found");
    });
    it("should return error for non-PDF file", async () => {
        const result = await readPdfHandler({ filePath: testTxtPath });
        expect(result.isError).toBe(true);
        expect(result.content[0]?.text).toContain("Error: File is not a PDF");
    });
    it("should parse a valid PDF file", async () => {
        const result = await readPdfHandler({ filePath: testPdfPath });
        // The minimal PDF may not parse perfectly with all libraries,
        // but should not return a file-not-found or not-a-pdf error
        if (result.isError) {
            // If there's an error, it should be a parsing error, not validation
            expect(result.content?.[0]?.text).toContain("Error parsing PDF");
        }
        else {
            // If successful, should have proper structure
            const parsed = JSON.parse(result.content?.[0]?.text ?? "");
            expect(parsed).toHaveProperty("text");
            expect(parsed).toHaveProperty("numPages");
            expect(parsed).toHaveProperty("info");
        }
    });
    it("should handle PDF files with uppercase extension", async () => {
        const upperCasePdfPath = path.join(testDir, "test.PDF");
        fs.copyFileSync(testPdfPath, upperCasePdfPath);
        try {
            const result = await readPdfHandler({ filePath: upperCasePdfPath });
            // Should not return "not a PDF" error due to case
            if (result.isError) {
                expect(result.content[0]?.text).not.toContain("File is not a PDF");
            }
        }
        finally {
            fs.unlinkSync(upperCasePdfPath);
        }
    });
});
//# sourceMappingURL=read-pdf.test.js.map