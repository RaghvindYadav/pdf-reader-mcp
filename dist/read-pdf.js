import { z } from "zod";
import { PDFParse } from "pdf-parse";
import fs from "fs";
import path from "path";
// Tool input schema
export const readPdfInputSchema = {
    filePath: z.string().describe("Absolute path to the PDF file to read"),
};
// Handler for the read_pdf tool
export async function readPdfHandler({ filePath }) {
    // Validate file exists
    if (!fs.existsSync(filePath)) {
        return {
            content: [
                {
                    type: "text",
                    text: `Error: File not found: ${filePath}`,
                },
            ],
            isError: true,
        };
    }
    // Validate it's a PDF file
    if (path.extname(filePath).toLowerCase() !== ".pdf") {
        return {
            content: [
                {
                    type: "text",
                    text: `Error: File is not a PDF: ${filePath}`,
                },
            ],
            isError: true,
        };
    }
    try {
        // Read the PDF file
        const dataBuffer = fs.readFileSync(filePath);
        // Parse the PDF
        const pdfParser = new PDFParse({ data: dataBuffer });
        const textResult = await pdfParser.getText();
        const infoResult = await pdfParser.getInfo();
        // Clean up
        await pdfParser.destroy();
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        text: textResult.text,
                        numPages: textResult.pages.length,
                        info: {
                            title: infoResult.info?.Title,
                            author: infoResult.info?.Author,
                            subject: infoResult.info?.Subject,
                            creator: infoResult.info?.Creator,
                            producer: infoResult.info?.Producer,
                            creationDate: infoResult.info?.CreationDate,
                            modificationDate: infoResult.info?.ModDate,
                        },
                    }, null, 2),
                },
            ],
        };
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
            content: [
                {
                    type: "text",
                    text: `Error parsing PDF: ${errorMessage}`,
                },
            ],
            isError: true,
        };
    }
}
//# sourceMappingURL=read-pdf.js.map