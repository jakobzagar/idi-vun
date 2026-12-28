// Prisma pri mode: "insensitive" uporabi ILIKE in znakov %, _ in \ ne ubeži sama.
export function escapeLike(value: string) {
    return value.replace(/[\\%_]/g, "\\$&");
}
