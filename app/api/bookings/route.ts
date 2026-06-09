import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/booking-schema";
import { createBooking } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求内容不是有效 JSON。" }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "预约信息不完整或格式不正确。",
        fields: parsed.error.flatten().fieldErrors
      },
      { status: 400 }
    );
  }

  try {
    const booking = createBooking(parsed.data);

    if (!booking) {
      return NextResponse.json({ error: "预约创建失败。" }, { status: 500 });
    }

    return NextResponse.json(
      {
        booking: {
          id: booking.id,
          status: booking.status,
          createdAt: booking.createdAt
        }
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "预约暂时无法提交，请稍后再试。" }, { status: 500 });
  }
}
