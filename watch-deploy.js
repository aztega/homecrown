const { watch } = require("node:fs");
const { spawn } = require("node:child_process");
const path = require("node:path");

const projectDirectory = __dirname;
const publicDirectory = path.join(projectDirectory, "public");
const debounceMilliseconds = 1200;

let debounceTimer;
let deployProcess;
let deployQueued = false;

function deploy() {
  debounceTimer = undefined;
  if (deployProcess) return;

  deployQueued = false;
  console.log("Deploying public/ to https://home-crown.web.app ...");
  deployProcess = spawn(
    "npx",
    [
      "--yes",
      "firebase-tools@latest",
      "deploy",
      "--only",
      "hosting",
      "--project",
      "home-crown",
    ],
    { cwd: projectDirectory, stdio: "inherit" },
  );

  deployProcess.on("error", (error) => {
    console.error("Could not start Firebase deploy:", error);
  });
  deployProcess.on("exit", (code, signal) => {
    deployProcess = undefined;
    if (code === 0) {
      console.log("Deploy complete.");
    } else {
      console.error(
        `Firebase deploy failed${signal ? ` (${signal})` : ` with exit code ${code}`}.`,
      );
    }
    if (deployQueued) scheduleDeploy();
  });
}

function scheduleDeploy() {
  deployQueued = true;
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(deploy, debounceMilliseconds);
}

watch(
  publicDirectory,
  { recursive: true },
  (eventType, filename) => {
    console.log(`Detected ${eventType}: ${filename || "public/"}`);
    scheduleDeploy();
  },
).on("error", (error) => {
  console.error("Could not watch public/:", error);
  process.exitCode = 1;
});

console.log("Watching public/ for changes. Press Ctrl+C to stop.");
deploy();
