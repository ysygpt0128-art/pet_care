import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { BookingInput, BookingStatus } from "@/lib/booking-schema";

export type Booking = {
  id: number;
  ownerName: string;
  ownerPhone: string;
  petName: string;
  petType: string;
  serviceType: string;
  visitTime: string;
  preferredDate: string | null;
  notes: string | null;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
};

type BookingRow = {
  id: number;
  owner_name: string;
  owner_phone: string;
  pet_name: string;
  pet_type: string;
  service_type: string;
  visit_time: string;
  preferred_date: string | null;
  notes: string | null;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
};

type RunResult = {
  changes: number;
  lastInsertRowid: number | bigint;
};

let db: DatabaseSync | null = null;

function getDatabasePath() {
  const configured = process.env.DATABASE_PATH?.trim();

  if (!configured) {
    return path.join(process.cwd(), "data", "pet-care.sqlite");
  }

  return path.isAbsolute(configured)
    ? configured
    : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
}

function toBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    ownerName: row.owner_name,
    ownerPhone: row.owner_phone,
    petName: row.pet_name,
    petType: row.pet_type,
    serviceType: row.service_type,
    visitTime: row.visit_time,
    preferredDate: row.preferred_date,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function getDb() {
  if (db) {
    return db;
  }

  const databasePath = getDatabasePath();
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });

  db = new DatabaseSync(databasePath);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_name TEXT NOT NULL,
      owner_phone TEXT NOT NULL,
      pet_name TEXT NOT NULL,
      pet_type TEXT NOT NULL,
      service_type TEXT NOT NULL,
      visit_time TEXT NOT NULL,
      preferred_date TEXT,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_created_at
      ON bookings(created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_bookings_status
      ON bookings(status);
  `);

  return db;
}

export function createBooking(input: BookingInput) {
  const database = getDb();
  const now = new Date().toISOString();
  const result = database
    .prepare(
      `
      INSERT INTO bookings (
        owner_name,
        owner_phone,
        pet_name,
        pet_type,
        service_type,
        visit_time,
        preferred_date,
        notes,
        status,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
    `
    )
    .run(
      input.ownerName,
      input.ownerPhone,
      input.petName,
      input.petType,
      input.serviceType,
      input.visitTime,
      input.preferredDate ?? null,
      input.notes ?? null,
      now,
      now
    ) as RunResult;

  return getBookingById(Number(result.lastInsertRowid));
}

export function getBookingById(id: number) {
  const row = getDb()
    .prepare("SELECT * FROM bookings WHERE id = ?")
    .get(id) as BookingRow | undefined;

  return row ? toBooking(row) : null;
}

export function listBookings() {
  const rows = getDb()
    .prepare("SELECT * FROM bookings ORDER BY created_at DESC")
    .all() as BookingRow[];

  return rows.map(toBooking);
}

export function updateBookingStatus(id: number, status: BookingStatus) {
  const updatedAt = new Date().toISOString();
  const result = getDb()
    .prepare("UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?")
    .run(status, updatedAt, id) as RunResult;

  if (result.changes === 0) {
    return null;
  }

  return getBookingById(id);
}
