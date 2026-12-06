import { spawn } from "node:child_process";

// The free Railway plan fits web, Postgres and one API/worker container.
// A failed child stops the container so Railway restarts both processes.
const children = ["dist/main.js", "dist/worker.js"].map((entry) =>
  spawn(process.execPath, [entry], { stdio: "inherit" }),
);
let stopping = false;
let exitCode = 0;
let remaining = children.length;

function stop(code) {
  if (stopping) return;
  stopping = true;
  exitCode = code;
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
  }
  setTimeout(() => {
    for (const child of children) child.kill("SIGKILL");
    process.exit(exitCode);
  }, 10_000).unref();
}

for (const child of children) {
  child.once("error", (error) => {
    console.error("Could not start SantaSwipe process:", error.message);
    stop(1);
  });
  child.once("exit", () => {
    remaining -= 1;
    if (!stopping) stop(1);
    if (remaining === 0) process.exit(exitCode);
  });
}
process.once("SIGTERM", () => stop(0));
process.once("SIGINT", () => stop(0));
