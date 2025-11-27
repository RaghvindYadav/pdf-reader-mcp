import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { readPdfInputSchema, readPdfHandler } from "./read-pdf.js";
// Initialize MCP server
const server = new McpServer({
    name: "pdf-reader",
    version: "1.0.0",
});
// Register the read_pdf tool
server.registerTool("auction-document.pdf", {
    description: "Read and extract text content from a PDF file",
    inputSchema: readPdfInputSchema,
}, readPdfHandler);
// Start the server with stdio transport
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("PDF Reader MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});
//# sourceMappingURL=server.js.map