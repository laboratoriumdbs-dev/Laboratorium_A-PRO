import { createClient } from "npm:@supabase/supabase-js@2";
import webPushModule from "npm:web-push@3.6.7";

const webPush = (webPushModule as unknown as { default?: typeof webPushModule }).default ?? webPushModule;

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const hookSecret = Deno.env.get("BOOKING_WEBHOOK_SECRET");
  if (!hookSecret || req.headers.get("x-booking-webhook-secret") !== hookSecret) {
    return new Response("Unauthorized", { status: 401 });
  }

  let payload: Record<string, unknown>;
  try { payload = await req.json(); }
  catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }

  // Only new rows in the Home Service order table are allowed to trigger a push.
  if (payload.type !== "INSERT" || payload.schema !== "public" || payload.table !== "lab_home_service_orders_v1") {
    return Response.json({ skipped: true, reason: "Not a new Home Service booking" });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY");
  const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY");
  const vapidSubject = Deno.env.get("VAPID_SUBJECT") || "mailto:admin@example.com";
  if (!supabaseUrl || !serviceRoleKey || !vapidPublicKey || !vapidPrivateKey) {
    return Response.json({ error: "Push server configuration is incomplete" }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data: subscriptions, error } = await supabase
    .from("apro_web_push_subscriptions")
    .select("id, endpoint, p256dh, auth_key")
    .eq("enabled", true);
  if (error) return Response.json({ error: "Unable to read push subscriptions" }, { status: 500 });
  if (!subscriptions?.length) return Response.json({ sent: 0, message: "No subscribed devices" });

  webPush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
  const record = (payload.record && typeof payload.record === "object") ? payload.record as Record<string, unknown> : {};
  const bookingId = String(record.id ?? record.no_lab ?? crypto.randomUUID());
  const message = JSON.stringify({
    kind: "home_service_booking",
    id: bookingId,
    title: "Pesanan Home Service Baru",
    body: "Ada pesanan Home Service baru. Buka aplikasi A-PRO untuk melihat detail.",
    url: "/Laboratorium_A-PRO/",
    timestamp: Date.now()
  });

  let sent = 0;
  let failed = 0;
  const results = await Promise.all(subscriptions.map(async (item) => {
    try {
      await webPush.sendNotification({
        endpoint: item.endpoint,
        keys: { p256dh: item.p256dh, auth: item.auth_key }
      }, message, { TTL: 120, urgency: "high" });
      sent++;
    } catch (err) {
      failed++;
      const statusCode = Number((err as { statusCode?: number })?.statusCode || 0);
      if (statusCode === 404 || statusCode === 410) {
        await supabase.from("apro_web_push_subscriptions").delete().eq("id", item.id);
      }
    }
  }));

  return Response.json({ sent, failed, checked: subscriptions.length });
});
