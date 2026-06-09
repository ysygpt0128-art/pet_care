"use client";

import { LockKeyhole, PawPrint } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(result.error || "登录失败。");
      }

      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "登录失败。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-svh bg-page px-4 py-10 text-ink">
      <div className="mx-auto flex min-h-[calc(100svh-80px)] w-full max-w-md items-center">
        <section className="w-full rounded-card border border-line bg-white p-6 shadow-card">
          <div className="mb-7 flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-mint text-mint-strong">
              <PawPrint size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="m-0 text-sm font-black text-mint-strong">绒绒宠护</p>
              <h1 className="m-0 text-2xl font-black">店员后台登录</h1>
            </div>
          </div>

          <form className="grid gap-4" onSubmit={handleSubmit}>
            <label className="grid gap-1.5 text-[13px] font-extrabold text-muted">
              管理密码
              <input
                className="min-h-11 rounded-card border border-line bg-white px-3 text-base text-ink transition focus:border-mint-strong focus:shadow-[0_0_0_4px_rgba(47,154,130,0.14)]"
                type="password"
                value={password}
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            <button
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-coral px-5 font-extrabold text-white shadow-[0_12px_26px_rgba(255,113,95,0.26)] transition hover:-translate-y-0.5 hover:bg-[#ef604f] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              type="submit"
              disabled={submitting}
            >
              <LockKeyhole size={18} aria-hidden="true" />
              {submitting ? "登录中..." : "进入后台"}
            </button>
            {error ? (
              <p className="m-0 rounded-card bg-coral-soft px-4 py-3 leading-7 text-ink">
                {error}
              </p>
            ) : null}
          </form>
        </section>
      </div>
    </main>
  );
}
