import { z } from "zod";
import { AttendanceStatus } from "../generated/prisma/client.js";

export const setAttendanceSchema = z.object({
    status: z.enum(AttendanceStatus),
});

export type SetAttendanceInput = z.output<typeof setAttendanceSchema>;
