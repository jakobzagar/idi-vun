import { unlink } from "node:fs/promises";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

// pot je enaka iz src/lib in dist/lib
export const PHOTO_DIRECTORY = fileURLToPath(new URL("../../uploads/", import.meta.url));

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
