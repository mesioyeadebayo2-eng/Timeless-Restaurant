import { connection, NextResponse } from "next/server";
import { getPublicMenu } from "@/lib/store";

export async function GET() {
  await connection();
  const data = getPublicMenu();
  return NextResponse.json(
    {
      ok: true,
      categories: data.categories,
      menu: data.menu,
      settings: data.settings,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
