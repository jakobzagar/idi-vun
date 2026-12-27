import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ImageExtension } from "./image_type.js";

// pot je enaka iz src/lib in dist/lib
export const PHOTO_DIRECTORY = fileURLToPath(new URL("../../uploads/", import.meta.url));

// javna pot, na kateri strežnik ponuja shranjene fotografije
const PHOTO_URL_PREFIX = "/api/uploads";

// Shrani fotografijo pod naključnim imenom in vrne njen naslov.
export async function savePhotoFile(data: Buffer, extension: ImageExtension): Promise<string> {
    const fileName = `${randomUUID()}.${extension}`;

    await mkdir(PHOTO_DIRECTORY, { recursive: true });
    await writeFile(join(PHOTO_DIRECTORY, fileName), data);
    return `${PHOTO_URL_PREFIX}/${fileName}`;
}

// Napake samo zapiše v dnevnik, ker so zapisi v bazi takrat že izbrisani.
export async function deletePhotoFiles(imageUrls: string[]) {
    await Promise.all(imageUrls.map(deletePhotoFile));
}

async function deletePhotoFile(imageUrl: string) {
    // samo ime datoteke, da pot iz baze ne more kazati izven mape s fotografijami
    const fileName = basename(imageUrl);

    try {
        await unlink(join(PHOTO_DIRECTORY, fileName));
    } catch (error) {
        console.error(`Datoteke fotografije ${fileName} ni bilo mogoče izbrisati`, error);
    }
}
