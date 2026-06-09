import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const nodeDir = path.dirname(process.execPath);
const previousPath = process.env.PATH || process.env.Path || "";
const env = { ...process.env };

delete env.PATH;
delete env.Path;
env.PATH = `${nodeDir};${previousPath}`;

const logPath = path.join(cwd, ".next-dev.spawn.log");
fs.appendFileSync(logPath, `starting at ${new Date().toISOString()}\n`);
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
    detached: true,
    env,
    stdio: "ignore",
    windowsHide: true
  }
);

child.unref();
console.log(`started pid ${child.pid}`);
