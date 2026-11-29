import { requireAdminPage } from "@/lib/admin-auth";
import {
  getUnreadNotificationsCount,
  listNotifications,
} from "@/services/notifications.service";
import NotificationsClient from "./NotificationsClient";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  await requireAdminPage();

  const [notifications, unreadCount] = await Promise.all([
    listNotifications({ limit: 100 }),
    getUnreadNotificationsCount(),
  ]);

  return (
    <NotificationsClient
      initialNotifications={notifications}
      initialUnreadCount={unreadCount}
    />
  );
}
