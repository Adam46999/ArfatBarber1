import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(
  new URL("../../", import.meta.url)
);

const stages = [
  {
    name: "DOCUMENTATION_CONTRACT",
    script: "scripts/quality/verify-quality.mjs"
  },
  {
    name: "BROWSER_INFRASTRUCTURE",
    script: "scripts/quality/browser/verify-environment.mjs"
  }
];

let failures = 0;

console.log("========== ARFAT QUALITY GATE ==========");

for (const stage of stages) {
  console.log(`\nSTAGE=${stage.name}`);

  const result = spawnSync(
    process.execPath,
    [stage.script],
    {
      cwd: root,
      stdio: "inherit",
      windowsHide: true
    }
  );

  const passed = !result.error && result.status === 0;

  console.log(
    `${stage.name}=${passed ? "PASS" : "FAIL"}`
  );

  if (!passed) failures++;
}

console.log("\n========== QUALITY GATE SUMMARY ==========");
console.log(`STAGES_TOTAL=${stages.length}`);
console.log(`STAGES_PASSED=${stages.length - failures}`);
console.log(`STAGES_FAILED=${failures}`);
console.log("QUALITY_RULES=160");
console.log("APPLICATION_UI_TESTS=NOT_RUN");
console.log("REAL_BOOKING_TESTS=NOT_RUN");
console.log("PHYSICAL_DEVICE_TESTS=NOT_RUN");
console.log("UX_ACCEPTANCE=NOT_EVALUATED");
console.log("SCOPE=DOCUMENTATION_AND_TEST_INFRASTRUCTURE");
console.log(`STATUS=${failures ? "FAILED" : "SUCCESS"}`);

process.exitCode = failures ? 1 : 0;
