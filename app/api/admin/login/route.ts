import { NextResponse } from "next/server";
import { z } from "zod";
import {
  compareAdminPassword,
  createAdminSessionValue,
  setAdminSessionCookie
} from "@/lib/auth";

export const runtime = "nodejs";

const loginSchema = z.object({
  password: z.string().min(1)
});

export async function POST(request: Request) {
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json(
      { error: "后台环境变量尚未配置。" },
      { status: 500 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求内容不是有效 JSON。" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);

  if (!parsed.success || !compareAdminPassword(parsed.data.password)) {
    return NextResponse.json({ error: "密码不正确。" }, { status: 401 });
  }

  await setAdminSessionCookie(createAdminSessionValue());

  return NextResponse.json({ ok: true });
}
