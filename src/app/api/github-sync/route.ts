import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const stateFilePath = path.join(
      process.cwd(),
      "public",
      "data",
      "admin-state.json"
    );

    fs.mkdirSync(path.dirname(stateFilePath), { recursive: true });

    fs.writeFileSync(
      stateFilePath,
      JSON.stringify(
        {
          updatedAt: new Date().toISOString(),
          customCourses: body.customCourses || null,
          uploadedVideos: body.uploadedVideos || [],
          uploadedMaterials: body.uploadedMaterials || [],
          notices: body.notices || null,
          siteSettings: body.siteSettings || null,
          inquiries: body.inquiries || null,
          issuanceRecords: body.issuanceRecords || null,
          reviews: body.reviews || null,
        },
        null,
        2
      ),
      "utf-8"
    );

    try {
      execSync("git add -A", {
        cwd: process.cwd(),
        stdio: "pipe",
      });

      const status = execSync("git status --porcelain", {
        cwd: process.cwd(),
        encoding: "utf-8",
      });

      if (status.trim().length > 0) {
        execSync(
          'git commit -m "Admin web sync: update CheumEdu platform, courses, videos, and materials"',
          {
            cwd: process.cwd(),
            stdio: "pipe",
          }
        );
      }

      execSync("git push origin main", {
        cwd: process.cwd(),
        stdio: "pipe",
      });

      return NextResponse.json({
        ok: true,
        mode: "local-git-push",
        message:
          "✓ GitHub(azamazing11-star/cheumedu) 원격 저장소에 실시간 자동 업로드(git push)가 완료되었습니다!",
      });
    } catch (gitErr: unknown) {
      const errMsg =
        gitErr instanceof Error ? gitErr.message : "Git push execution error";
      return NextResponse.json({
        ok: true,
        mode: "saved-locally",
        message: `✓ 로컬 파일 저장 완료 (GitHub 원격 저장소 연결 후 Push 됩니다: ${errMsg})`,
      });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
