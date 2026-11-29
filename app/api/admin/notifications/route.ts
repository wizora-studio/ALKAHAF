import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  getUnreadNotificationsCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/notifications.service";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get("unread") === "true";

  const [notifications, unreadCount] = await Promise.all([
    listNotifications({ unreadOnly, limit: 100 }),
    getUnreadNotificationsCount(),
  ]);

  return NextResponse.json({ notifications, unreadCount });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => null)) as {
    action?: string;
    id?: string;
  } | null;

  if (body?.action === "mark_all_read") {
    await markAllNotificationsRead();
  } else if (body?.id) {
    await markNotificationRead(String(body.id));
  } else {
    return NextResponse.json(
      { error: "Specify notification id or action: 'mark_all_read'." },
      { status: 400 },
    );
  }

  const unreadCount = await getUnreadNotificationsCount();
  return NextResponse.json({ ok: true, unreadCount });
}
