import fs from "node:fs";
import path from "node:path";
import { NextResponse, connection } from "next/server";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9._-]+$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  await connection();
  const { filename } = await context.params;
  if (!filename || !SAFE_FILENAME_REGEX.test(filename) || filename.includes("..")) {
    return NextResponse.json({ ok: false, message: "Invalid image filename." }, { status: 400 });
  }

  const ext = path.extname(filename).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return NextResponse.json({ ok: false, message: "Unsupported image type." }, { status: 400 });
  }

  const candidates = [
    path.join(process.cwd(), "data", "uploads", filename),
    path.join(process.cwd(), "public", "uploads", filename),
  ];

  const foundPath = candidates.find((p) => fs.existsSync(p));
  if (!foundPath) {
    return NextResponse.json({ ok: false, message: "Image not found." }, { status: 404 });
  }

  const buffer = fs.readFileSync(foundPath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
