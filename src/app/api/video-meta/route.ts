import { NextResponse } from "next/server";

function formatDurationSeconds(totalSeconds: number): string {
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

function parseIso8601Duration(iso: string): number | null {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/i);
  if (!match) return null;
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  const total = h * 3600 + m * 60 + s;
  return total > 0 ? total : null;
}

function extractYoutubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  return match ? match[1] : null;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawUrl = (searchParams.get("url") || "").trim();
    if (!rawUrl) {
      return NextResponse.json(
        { ok: false, message: "url 파라미터가 필요합니다." },
        { status: 400 }
      );
    }

    // 1. YouTube
    const ytId = extractYoutubeId(rawUrl);
    if (ytId) {
      const watchUrl = `https://www.youtube.com/watch?v=${ytId}`;
      const res = await fetch(watchUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
          "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
        },
        cache: "no-store",
      });
      if (res.ok) {
        const html = await res.text();
        let seconds: number | null = null;

        const lenMatch = html.match(/"lengthSeconds"\s*:\s*"(\d+)"/);
        if (lenMatch) {
          seconds = Number(lenMatch[1]);
        }
        if (!seconds) {
          const approxMatch = html.match(/"approxDurationMs"\s*:\s*"(\d+)"/);
          if (approxMatch) {
            seconds = Math.round(Number(approxMatch[1]) / 1000);
          }
        }
        if (!seconds) {
          const metaMatch = html.match(
            /itemprop="duration"\s+content="(PT[^"]+)"/i
          );
          if (metaMatch) {
            seconds = parseIso8601Duration(metaMatch[1]);
          }
        }

        let title: string | undefined = undefined;
        const titleMatch = html.match(
          /<meta\s+name="title"\s+content="([^"]+)"/i
        );
        if (titleMatch) {
          title = titleMatch[1]
            .replace(/&amp;/g, "&")
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
        }

        if (seconds && seconds > 0) {
          return NextResponse.json({
            ok: true,
            provider: "youtube",
            durationSeconds: seconds,
            duration: formatDurationSeconds(seconds),
            title,
          });
        }
      }
      return NextResponse.json({
        ok: false,
        provider: "youtube",
        message: "유튜브 영상 길이 정보를 추출할 수 없습니다.",
      });
    }

    // 2. Vimeo oEmbed
    if (/vimeo\.com/i.test(rawUrl)) {
      const oembedRes = await fetch(
        `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(rawUrl)}`,
        { cache: "no-store" }
      );
      if (oembedRes.ok) {
        const data = await oembedRes.json();
        if (typeof data?.duration === "number" && data.duration > 0) {
          return NextResponse.json({
            ok: true,
            provider: "vimeo",
            durationSeconds: data.duration,
            duration: formatDurationSeconds(data.duration),
            title: data.title,
          });
        }
      }
    }

    // 3. Google Drive public video preview metadata
    const gdriveMatch =
      rawUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
      rawUrl.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
    if (gdriveMatch) {
      const fileId = gdriveMatch[1];
      const infoRes = await fetch(
        `https://drive.google.com/get_video_info?docid=${fileId}`,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
          cache: "no-store",
        }
      );
      if (infoRes.ok) {
        const text = await infoRes.text();
        const params = new URLSearchParams(text);
        const lenStr = params.get("length_seconds");
        const titleStr = params.get("title") || undefined;
        const seconds = lenStr ? Number(lenStr) : 0;
        if (seconds > 0) {
          return NextResponse.json({
            ok: true,
            provider: "gdrive",
            durationSeconds: seconds,
            duration: formatDurationSeconds(seconds),
            title: titleStr,
          });
        }
      }
    }

    return NextResponse.json({
      ok: false,
      message: "자동 재생시간을 감지할 수 없는 링크입니다.",
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "영상 정보 조회 오류";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
