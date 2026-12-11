import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const apiDir = path.join(process.cwd(), "src", "app", "api");
const backupDir = path.join(process.cwd(), ".api_backup_tmp");

let moved = false;
try {
  if (fs.existsSync(apiDir)) {
    fs.renameSync(apiDir, backupDir);
    moved = true;
  }
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, STATIC_EXPORT: "true" },
  });
} finally {
  if (moved && fs.existsSync(backupDir)) {
    fs.renameSync(backupDir, apiDir);
  }
}
