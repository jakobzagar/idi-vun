export type ImageExtension = "jpg" | "png" | "webp";

const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Tip določi po začetnih bajtih, ker lahko odjemalec ime in tip datoteke poljubno navede.
// Vrne null, če datoteka ni dovoljena slika.
export function detectImageExtension(data: Buffer): ImageExtension | null {
    if (startsWith(data, JPEG_SIGNATURE)) {
        return "jpg";
    }
    if (startsWith(data, PNG_SIGNATURE)) {
        return "png";
    }
    // WebP: "RIFF", 4 bajti velikosti, "WEBP"
    if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") {
        return "webp";
    }
    return null;
}

function startsWith(data: Buffer, signature: Buffer) {
    return data.subarray(0, signature.length).equals(signature);
}
