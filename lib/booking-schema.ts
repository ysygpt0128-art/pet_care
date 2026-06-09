import { z } from "zod";
import {
  BOOKING_STATUSES,
  PET_TYPES,
  SERVICE_TYPES,
  VISIT_TIMES
} from "@/lib/booking-options";

const optionalTrimmedText = (max: number) =>
  z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return undefined;
      }
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : undefined;
    },
    z.string().max(max).optional()
  );

export const bookingSchema = z.object({
  ownerName: z.string().trim().min(1, "请输入主人姓名").max(60),
  ownerPhone: z
    .string()
    .trim()
    .min(6, "请输入联系电话")
    .max(30)
    .regex(/^[0-9+\-\s()]+$/, "联系电话格式不正确"),
  petName: z.string().trim().min(1, "请输入宠物名字").max(60),
  petType: z.enum(PET_TYPES),
  serviceType: z.enum(SERVICE_TYPES),
  visitTime: z.enum(VISIT_TIMES),
  preferredDate: z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return undefined;
      }
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : undefined;
    },
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式不正确")
      .optional()
  ),
  notes: optionalTrimmedText(500)
});

export const bookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES)
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
