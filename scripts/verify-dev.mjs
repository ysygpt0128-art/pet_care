import { spawn } from "node:child_process";
import path from "node:path";

const cwd = process.cwd();
const nodeDir = path.dirname(process.execPath);
const previousPath = process.env.PATH || process.env.Path || "";
const env = { ...process.env };

delete env.PATH;
delete env.Path;
env.PATH = `${nodeDir};${previousPath}`;

const child = spawn(
  process.execPath,
  [
    path.join(cwd, "node_modules", "next", "dist", "bin", "next"),
    "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3000"
  ],
  {
    cwd,
    env
  }
);

let log = "";
const appendLog = (chunk) => {
  log += chunk.toString();
};

child.stdout.on("data", appendLog);
child.stderr.on("data", appendLog);

async function waitForReady() {
  const started = Date.now();

  while (Date.now() - started < 30000) {
    if (log.includes("Ready")) {
      return;
    }

    if (child.exitCode !== null) {
      throw new Error(`Next dev exited early.\n${log}`);
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`Timed out waiting for Next dev.\n${log}`);
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new Error(`${url} failed with ${response.status}: ${text}`);
  }

  return { response, data };
}

try {
  await waitForReady();

  const home = await fetch("http://127.0.0.1:3000");
  if (!home.ok) {
    throw new Error(`Home page failed with ${home.status}`);
  }

  const bookingResult = await requestJson("http://127.0.0.1:3000/api/bookings", {
    method: "POST",
    body: JSON.stringify({
      ownerName: "测试主人",
      ownerPhone: "13800138000",
      petName: "豆豆",
      petType: "小型犬",
      serviceType: "基础香氛洗护",
      visitTime: "今天 14:00 - 16:00",
      preferredDate: "2026-06-08",
      notes: "自动验证预约"
    })
  });

  const bookingId = bookingResult.data.booking.id;
  const login = await requestJson("http://127.0.0.1:3000/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ password: "admin123" })
  });
  const cookie = login.response.headers.get("set-cookie")?.split(";")[0];

  if (!cookie) {
    throw new Error("Admin login did not set a session cookie.");
  }

  const update = await requestJson(
    `http://127.0.0.1:3000/api/admin/bookings/${bookingId}`,
    {
      method: "PATCH",
      headers: {
        Cookie: cookie
      },
      body: JSON.stringify({ status: "contacted" })
    }
  );

  console.log(
    JSON.stringify(
      {
        home: home.status,
        bookingId,
        bookingStatus: bookingResult.data.booking.status,
        updatedStatus: update.data.booking.status
      },
      null,
      2
    )
  );
} finally {
  child.kill();
}
