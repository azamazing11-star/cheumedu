import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const ALLOWED_FOLDERS = new Set(["materials", "videos", "images"]);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "materials").trim();
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "materials";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, message: "업로드할 파일이 전달되지 않았습니다." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const originalName = path.basename(file.name || "uploaded-file");
    const ext = path.extname(originalName).replace(/[^a-zA-Z0-9.]/g, "") || "";
    const baseName = path
      .basename(originalName, path.extname(originalName))
      .replace(/[^\w\uAC00-\uD7A3.-]+/g, "_")
      .slice(0, 60);
    const savedName = `${Date.now()}_${baseName || "file"}${ext}`;

    const targetDir = path.join(process.cwd(), "public", "uploads", folder);
    fs.mkdirSync(targetDir, { recursive: true });

    const fullPath = path.join(targetDir, savedName);
    fs.writeFileSync(fullPath, buffer);

    const publicUrl = `/uploads/${folder}/${encodeURIComponent(savedName)}`;

    return NextResponse.json({
      ok: true,
      url: publicUrl,
      fileName: originalName,
      fileSize: formatBytes(buffer.length),
      savedPath: `public/uploads/${folder}/${savedName}`,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "파일 업로드 중 오류가 발생했습니다.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
