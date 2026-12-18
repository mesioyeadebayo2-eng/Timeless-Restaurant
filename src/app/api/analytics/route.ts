import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";

type AnalyticsEventType = "page_view" | "menu_interaction" | "checkout_start";

export async function POST(request: Request) {
  let body: { eventType?: AnalyticsEventType; path?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const eventType = body.eventType;
  if (
    eventType !== "page_view" &&
    eventType !== "menu_interaction" &&
    eventType !== "checkout_start"
  ) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    const store = readStore();
    const analytics = store.analytics ?? {
      pageViews: {},
      menuInteractions: 0,
      checkoutStarts: 0,
      orderSubmissions: 0,
      lastUpdatedAt: new Date().toISOString(),
    };

    if (eventType === "page_view") {
      const rawPath = typeof body.path === "string" ? body.path.split("?")[0] : "/";
      // Group dynamic tracking URLs without storing tokens or specific references
      const normalizedPath = rawPath.startsWith("/track-order/")
        ? "/track-order/[reference]"
        : rawPath.slice(0, 60) || "/";
      analytics.pageViews[normalizedPath] = (analytics.pageViews[normalizedPath] ?? 0) + 1;
    } else if (eventType === "menu_interaction") {
      analytics.menuInteractions += 1;
    } else if (eventType === "checkout_start") {
      analytics.checkoutStarts += 1;
    }

    analytics.lastUpdatedAt = new Date().toISOString();
    store.analytics = analytics;
    writeStore(store);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
