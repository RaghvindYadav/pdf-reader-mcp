import { z } from "zod";
export declare const readPdfInputSchema: {
    filePath: z.ZodString;
};
export declare function readPdfHandler({ filePath }: {
    filePath: string;
}): Promise<{
    content: {
        type: "text";
        text: string;
    }[];
    isError: boolean;
} | {
    content: {
        type: "text";
        text: string;
    }[];
    isError?: never;
}>;
//# sourceMappingURL=read-pdf.d.ts.map