import { NextResponse } from "next/server";
import { bookingStatusSchema } from "@/lib/booking-schema";
import { hasAdminSession } from "@/lib/auth";
import { updateBookingStatus } from "@/lib/db";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "未登录。" }, { status: 401 });
  }

  const { id } = await context.params;
  const bookingId = Number(id);

  if (!Number.isInteger(bookingId) || bookingId < 1) {
    return NextResponse.json({ error: "预约 ID 不正确。" }, { status: 400 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求内容不是有效 JSON。" }, { status: 400 });
  }

  const parsed = bookingStatusSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "预约状态不正确。" }, { status: 400 });
  }

  const booking = updateBookingStatus(bookingId, parsed.data.status);

  if (!booking) {
    return NextResponse.json({ error: "预约不存在。" }, { status: 404 });
  }

  return NextResponse.json({ booking });
}
