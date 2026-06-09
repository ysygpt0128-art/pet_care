"use client";

import type { Booking } from "@/lib/db";
import { BOOKING_STATUS_LABELS, BOOKING_STATUSES } from "@/lib/booking-options";
import { LogOut, PawPrint, RefreshCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type BookingStatus = (typeof BOOKING_STATUSES)[number];

const statusTone: Record<BookingStatus, string> = {
  new: "bg-coral-soft text-ink",
  contacted: "bg-sky text-ink",
  completed: "bg-mint text-ink-soft",
  canceled: "bg-line text-muted"
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function AdminDashboard({
  initialBookings
}: {
  initialBookings: Booking[];
}) {
  const router = useRouter();
  const [bookings, setBookings] = useState(initialBookings);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const counts = useMemo(() => {
    return bookings.reduce<Record<BookingStatus, number>>(
      (accumulator, booking) => {
        accumulator[booking.status] += 1;
        return accumulator;
      },
      { new: 0, contacted: 0, completed: 0, canceled: 0 }
    );
  }, [bookings]);

  async function updateStatus(id: number, status: BookingStatus) {
    setSavingId(id);
    setMessage("");

    try {
      const response = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });
      const result = (await response.json()) as { booking?: Booking; error?: string };

      if (!response.ok || !result.booking) {
        throw new Error(result.error || "状态更新失败。");
      }

      setBookings((current) =>
        current.map((booking) => (booking.id === id ? result.booking! : booking))
      );
      setMessage(`预约 #${id} 已更新为${BOOKING_STATUS_LABELS[status]}。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "状态更新失败。");
    } finally {
      setSavingId(null);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <main className="min-h-svh bg-page text-ink">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex w-[min(1160px,calc(100%_-_32px))] flex-wrap items-center justify-between gap-4 py-5">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-mint text-mint-strong">
              <PawPrint size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="m-0 text-sm font-black text-mint-strong">绒绒宠护</p>
              <h1 className="m-0 text-2xl font-black">预约后台</h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 font-extrabold text-mint-strong transition hover:border-mint-strong"
              type="button"
              onClick={() => router.refresh()}
            >
              <RefreshCcw size={17} aria-hidden="true" />
              刷新
            </button>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-4 font-extrabold text-white transition hover:bg-ink-soft"
              type="button"
              onClick={logout}
            >
              <LogOut size={17} aria-hidden="true" />
              退出
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto w-[min(1160px,calc(100%_-_32px))] py-8">
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BOOKING_STATUSES.map((status) => (
            <div className="rounded-card border border-line bg-white p-4 shadow-[0_10px_28px_rgba(23,35,31,0.05)]" key={status}>
              <p className="m-0 text-sm font-black text-muted">
                {BOOKING_STATUS_LABELS[status]}
              </p>
              <strong className="mt-1 block text-3xl text-ink">{counts[status]}</strong>
            </div>
          ))}
        </div>

        {message ? (
          <p className="mb-5 rounded-card border border-line bg-white px-4 py-3 leading-7 text-ink-soft">
            {message}
          </p>
        ) : null}

        <div className="overflow-hidden rounded-card border border-line bg-white shadow-card">
          <div className="grid gap-4 border-b border-line px-5 py-4 md:grid-cols-[72px_1fr_1fr_180px]">
            <span className="text-sm font-black text-muted">编号</span>
            <span className="text-sm font-black text-muted">客户与宠物</span>
            <span className="text-sm font-black text-muted">护理信息</span>
            <span className="text-sm font-black text-muted">状态</span>
          </div>

          {bookings.length === 0 ? (
            <div className="px-5 py-12 text-center text-muted">还没有预约记录。</div>
          ) : (
            bookings.map((booking) => (
              <article
                className="grid gap-4 border-b border-line px-5 py-5 last:border-b-0 md:grid-cols-[72px_1fr_1fr_180px]"
                key={booking.id}
              >
                <div>
                  <span className="text-xs font-black text-muted md:hidden">编号</span>
                  <p className="m-0 text-lg font-black">#{booking.id}</p>
                  <p className="m-0 text-xs text-muted">{formatDate(booking.createdAt)}</p>
                </div>
                <div className="grid gap-1 leading-7">
                  <span className="text-xs font-black text-muted md:hidden">
                    客户与宠物
                  </span>
                  <strong>{booking.ownerName}</strong>
                  <span className="text-muted">{booking.ownerPhone}</span>
                  <span>
                    {booking.petName} · {booking.petType}
                  </span>
                </div>
                <div className="grid gap-1 leading-7">
                  <span className="text-xs font-black text-muted md:hidden">
                    护理信息
                  </span>
                  <strong>{booking.serviceType}</strong>
                  <span className="text-muted">{booking.visitTime}</span>
                  {booking.preferredDate ? (
                    <span className="text-muted">期望日期：{booking.preferredDate}</span>
                  ) : null}
                  {booking.notes ? <span className="text-muted">备注：{booking.notes}</span> : null}
                </div>
                <div className="grid gap-2">
                  <span
                    className={`inline-flex w-fit rounded-full px-3 py-1 text-sm font-black ${statusTone[booking.status]}`}
                  >
                    {BOOKING_STATUS_LABELS[booking.status]}
                  </span>
                  <select
                    className="min-h-10 rounded-card border border-line bg-white px-3 text-ink transition focus:border-mint-strong focus:shadow-[0_0_0_4px_rgba(47,154,130,0.14)] disabled:opacity-70"
                    value={booking.status}
                    disabled={savingId === booking.id}
                    onChange={(event) =>
                      updateStatus(booking.id, event.target.value as BookingStatus)
                    }
                    aria-label={`更新预约 #${booking.id} 状态`}
                  >
                    {BOOKING_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {BOOKING_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
