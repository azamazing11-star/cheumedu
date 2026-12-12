export interface PersistentUploadResult {
  url: string;
  fileName: string;
  fileSize: string;
  storageMode: "server" | "dataurl" | "blob";
  warning?: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function uploadFilePersistent(
  file: File,
  folder: "materials" | "videos" | "images"
): Promise<PersistentUploadResult> {
  const fileSize = formatFileSize(file.size);

  // 1. Try local/Next.js server upload endpoint first (persists in public/uploads/...)
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.ok && data?.url) {
        return {
          url: data.url,
          fileName: data.fileName || file.name,
          fileSize: data.fileSize || fileSize,
          storageMode: "server",
        };
      }
    }
  } catch {
    // Fall through to browser-side persistence (e.g. static deployment)
  }

  // 2. Fallback for static hosting: DataURL for files <= 3MB so it persists in localStorage
  if (file.size <= 3 * 1024 * 1024) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("파일을 읽을 수 없습니다."));
      };
      reader.onerror = () => reject(new Error("파일 읽기 오류가 발생했습니다."));
      reader.readAsDataURL(file);
    });

    return {
      url: dataUrl,
      fileName: file.name,
      fileSize,
      storageMode: "dataurl",
    };
  }

  // 3. Large files on static host: temporary session blob URL with guidance
  const blobUrl = URL.createObjectURL(file);
  return {
    url: blobUrl,
    fileName: file.name,
    fileSize,
    storageMode: "blob",
    warning:
      "3MB 이상 대용량 파일은 현재 브라우저 세션에서만 임시 유지됩니다. 영구 배포 시 링크(URL) 등록(유튜브/구글드라이브)을 권장합니다.",
  };
}

export interface ParsedVideoEmbed {
  kind: "iframe" | "video";
  src: string;
  providerLabel: string;
}

export function parseVideoSource(url: string): ParsedVideoEmbed {
  const trimmed = url.trim();

  // YouTube (watch, shorts, youtu.be, embed)
  if (trimmed.includes("youtube.com/embed/")) {
    return { kind: "iframe", src: trimmed, providerLabel: "YouTube 연동 영상" };
  }
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      kind: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}`,
      providerLabel: "YouTube 연동 영상",
    };
  }

  // Google Drive video preview link
  const gdriveFileMatch = trimmed.match(
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/
  );
  if (gdriveFileMatch) {
    return {
      kind: "iframe",
      src: `https://drive.google.com/file/d/${gdriveFileMatch[1]}/preview`,
      providerLabel: "Google 드라이브 연동 영상",
    };
  }
  const gdriveOpenMatch = trimmed.match(
    /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/
  );
  if (gdriveOpenMatch) {
    return {
      kind: "iframe",
      src: `https://drive.google.com/file/d/${gdriveOpenMatch[1]}/preview`,
      providerLabel: "Google 드라이브 연동 영상",
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      kind: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      providerLabel: "Vimeo 연동 영상",
    };
  }

  return {
    kind: "video",
    src: trimmed,
    providerLabel: trimmed.startsWith("/uploads/")
      ? "서버 업로드 영상"
      : "직접 재생 영상",
  };
}

export function normalizeExternalMaterialUrl(url: string): {
  viewUrl: string;
  downloadUrl: string;
  isExternal: boolean;
} {
  const trimmed = url.trim();
  const isExternal = /^https?:\/\//i.test(trimmed);

  // Google Drive link -> offer clean view and direct download URL
  const gdriveMatch =
    trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (gdriveMatch) {
    const fileId = gdriveMatch[1];
    return {
      viewUrl: `https://drive.google.com/file/d/${fileId}/view`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      isExternal: true,
    };
  }

  return {
    viewUrl: trimmed,
    downloadUrl: trimmed,
    isExternal,
  };
}

export function formatDurationSeconds(totalSeconds: number): string {
  const sec = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = sec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function parseDurationToSeconds(duration?: string): number {
  if (!duration) return 0;
  const trimmed = duration.trim();
  if (!/^\d+:\d{2}(:\d{2})?$/.test(trimmed)) return 0;
  const parts = trimmed.split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return parts[0] * 60 + parts[1];
}

export function formatTotalCourseDuration(totalSeconds: number): string {
  const sec = Math.max(0, Math.round(totalSeconds));
  if (sec <= 0) return "";
  const hours = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = sec % 60;
  if (hours > 0) {
    return mins > 0 ? `${hours}시간 ${mins}분` : `${hours}시간`;
  }
  if (mins > 0) {
    return secs > 0 ? `${mins}분 ${secs}초` : `${mins}분`;
  }
  return `${secs}초`;
}

export function detectVideoDurationFromFile(
  file: File
): Promise<{ duration: string; durationSeconds: number } | null> {
  return new Promise((resolve) => {
    try {
      const objectUrl = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.preload = "metadata";

      const cleanup = () => {
        URL.revokeObjectURL(objectUrl);
        video.removeAttribute("src");
        video.load();
      };

      const timer = setTimeout(() => {
        cleanup();
        resolve(null);
      }, 6000);

      video.onloadedmetadata = () => {
        clearTimeout(timer);
        const dur = video.duration;
        cleanup();
        if (Number.isFinite(dur) && dur > 0) {
          const rounded = Math.round(dur);
          resolve({
            duration: formatDurationSeconds(rounded),
            durationSeconds: rounded,
          });
        } else {
          resolve(null);
        }
      };

      video.onerror = () => {
        clearTimeout(timer);
        cleanup();
        resolve(null);
      };

      video.src = objectUrl;
    } catch {
      resolve(null);
    }
  });
}

export async function detectVideoDurationFromUrl(
  url: string
): Promise<{ duration: string; durationSeconds: number; title?: string } | null> {
  const trimmed = url.trim();
  if (!trimmed) return null;

  // 1. Try server API for YouTube / Vimeo / Google Drive
  if (/youtube\.com|youtu\.be|vimeo\.com|drive\.google\.com/i.test(trimmed)) {
    try {
      const res = await fetch(
        `/api/video-meta?url=${encodeURIComponent(trimmed)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.ok && data?.duration && data?.durationSeconds > 0) {
          return {
            duration: data.duration,
            durationSeconds: data.durationSeconds,
            title: data.title,
          };
        }
      }
    } catch {
      // ignore network error
    }
    return null;
  }

  // 2. Direct video URL (MP4 / WebM / MOV / /uploads/videos/...)
  return new Promise((resolve) => {
    try {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.crossOrigin = "anonymous";

      const timer = setTimeout(() => {
        video.removeAttribute("src");
        resolve(null);
      }, 6000);

      video.onloadedmetadata = () => {
        clearTimeout(timer);
        const dur = video.duration;
        video.removeAttribute("src");
        if (Number.isFinite(dur) && dur > 0) {
          const rounded = Math.round(dur);
          resolve({
            duration: formatDurationSeconds(rounded),
            durationSeconds: rounded,
          });
        } else {
          resolve(null);
        }
      };

      video.onerror = () => {
        clearTimeout(timer);
        video.removeAttribute("src");
        resolve(null);
      };

      video.src = trimmed;
    } catch {
      resolve(null);
    }
  });
}
