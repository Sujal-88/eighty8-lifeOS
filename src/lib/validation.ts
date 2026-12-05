import { z } from "zod";
export const uuidSchema = z.string().uuid();
export const taskTitleSchema = z.string().trim().min(1).max(240);
