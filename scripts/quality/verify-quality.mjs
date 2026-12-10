import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const failures = [];

function check(name, condition) {
  console.log(`${name}=${condition ? "PASS" : "FAIL"}`);
  if (!condition) failures.push(name);
}

function read(relativePath) {
  const target = path.join(root, relativePath);
  return fs.existsSync(target)
    ? fs.readFileSync(target, "utf8")
    : "";
}

const standard = read("docs/quality/UI_UX_STANDARD.md");
const agents = read("AGENTS.md");
const report = read("docs/quality/QUALITY_REPORT.md");
const matrix = read("docs/quality/TEST_MATRIX.md");

console.log("========== ARFAT QUALITY CONTRACT ==========");

check("STANDARD_EXISTS", Boolean(standard));
check("AGENTS_EXISTS", Boolean(agents));
check("REPORT_TEMPLATE_EXISTS", Boolean(report));
check("TEST_MATRIX_EXISTS", Boolean(matrix));

const ids = [...standard.matchAll(/^- Q(\d{3}) /gm)]
  .map(match => Number(match[1]));

const expected = Array.from({ length: 160 }, (_, i) => i + 1);

check("RULE_COUNT", ids.length === 160);
check("RULE_UNIQUENESS", new Set(ids).size === 160);
check("RULE_SEQUENCE", ids.join(",") === expected.join(","));

check(
  "STANDARD_LINK",
  agents.includes("docs/quality/UI_UX_STANDARD.md")
);

const states = [
  "PASS",
  "FAIL",
  "NOT_TESTED",
  "NOT_APPLICABLE",
  "BLOCKED"
];

check(
  "VERIFICATION_STATES",
  states.every(state => standard.includes(state))
);

check(
  "REPORT_STATES",
  states.every(state => report.includes(state))
);

check(
  "LANGUAGE_MATRIX",
  ["Arabic", "Hebrew", "English"]
    .every(language => matrix.includes(language))
);

check(
  "VIEWPORT_MATRIX",
  [
    "320 x 568",
    "360 x 800",
    "390 x 844",
    "430 x 932",
    "768 x 1024",
    "1024 x 768",
    "1440 x 900"
  ].every(viewport => matrix.includes(viewport))
);

check(
  "CRITICAL_ACCEPTANCE_GATES",
  standard.includes("Required critical tests fail.") &&
  standard.includes("Required critical tests remain unverified.")
);

console.log(`QUALITY_RULES=${ids.length}`);
console.log("APPLICATION_TESTS=NOT_RUN");
console.log("BROWSER_TESTS=NOT_RUN");
console.log("UX_ACCEPTANCE=NOT_EVALUATED");
console.log("SCOPE=QUALITY_DOCUMENTATION_CONTRACT_ONLY");

if (failures.length) {
  console.log(`FAILED_CHECKS=${failures.join(",")}`);
  console.log("STATUS=FAILED");
  process.exitCode = 1;
} else {
  console.log("STATUS=SUCCESS");
}
