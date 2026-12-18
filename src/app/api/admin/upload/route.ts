import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/adminAuth";

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB limit
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export async function POST(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized. Please sign in to Admin first." },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid upload payload. Expected multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { ok: false, message: "No image file received." },
      { status: 400 }
    );
  }

  const ext = ALLOWED_TYPES[file.type.toLowerCase()];
  if (!ext) {
    return NextResponse.json(
      {
        ok: false,
        message: "Unsupported image format. Please upload JPG, PNG, WebP, or AVIF.",
      },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        message: "Image size must be greater than 0 and under 4 MB.",
      },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const fileName = `dish-${Date.now().toString(36)}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const uploadsDir = path.join(process.cwd(), "data", "uploads");

  try {
    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(path.join(uploadsDir, fileName), bytes);
    return NextResponse.json({
      ok: true,
      url: `/api/uploads/${fileName}`,
      storageMode: "local-data",
      message: "Image uploaded successfully.",
    });
  } catch {
    // Fallback data URL when deployed on read-only serverless filesystem before Supabase Storage is connected
    if (file.size <= 1_500_000) {
      const dataUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
      return NextResponse.json({
        ok: true,
        url: dataUrl,
        storageMode: "inline-fallback",
        message:
          "Read-only filesystem detected; image stored inline. Connect Supabase Storage for cloud media persistence.",
      });
    }
    return NextResponse.json(
      {
        ok: false,
        message:
          "Server storage is read-only for large files. Paste an external image URL or connect Supabase Storage.",
      },
      { status: 500 }
    );
  }
}
