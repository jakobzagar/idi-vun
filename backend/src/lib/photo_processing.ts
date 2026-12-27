import sharp from "sharp";
import type { ImageExtension } from "./image_type.js";

// majhna datoteka se lahko razširi v ogromno sliko in zasede ves pomnilnik
const MAX_PIXELS = 50_000_000;
const QUALITY = 90;

// Odstrani metapodatke (EXIF z lokacijo in napravo), ker so slike javno dostopne.
// Vrne null, če slike ni mogoče prebrati ali ima preveč pik.
export async function removePhotoMetadata(
    data: Buffer,
    extension: ImageExtension,
): Promise<Buffer | null> {
    // zasuk je zapisan v EXIF, zato ga je treba uporabiti pred odstranitvijo
    const image = sharp(data, { limitInputPixels: MAX_PIXELS, failOn: "error" }).autoOrient();

    try {
        // sharp metapodatkov privzeto ne prenese v novo sliko
        switch (extension) {
            case "jpg":
                return await image.jpeg({ quality: QUALITY }).toBuffer();
            case "png":
                return await image.png().toBuffer();
            case "webp":
                return await image.webp({ quality: QUALITY }).toBuffer();
        }
    } catch {
        return null;
    }
}
