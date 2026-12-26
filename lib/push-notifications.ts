import {
  cert,
  getApp,
  getApps,
  initializeApp,
} from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { createClient } from "@supabase/supabase-js";

function getFirebaseApp() {
  const rawCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!rawCredentials) {
    throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON");
  }

  const credentials = JSON.parse(rawCredentials);

  return getApps().length > 0
    ? getApp()
    : initializeApp({
        credential: cert({
          projectId: credentials.project_id,
          clientEmail: credentials.client_email,
          privateKey: credentials.private_key?.replace(/\\n/g, "\n"),
        }),
      });
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Missing Supabase server environment variables");
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function sendPushNotification({
  tokens,
  title,
  body,
  link,
}: {
  tokens: string[];
  title: string;
  body: string;
  link: string;
}) {
  if (tokens.length === 0) return;

  const messaging = getMessaging(getFirebaseApp());

  for (let index = 0; index < tokens.length; index += 500) {
    const batch = tokens.slice(index, index + 500);

    const result = await messaging.sendEachForMulticast({
      tokens: batch,
      notification: { title, body },
      data: { link },
      android: {
        priority: "high",
        notification: {
          channelId: "default",
          sound: "default",
        },
      },
    });

    console.info("Push notification result:", {
      successCount: result.successCount,
      failureCount: result.failureCount,
    });

    result.responses.forEach((response, responseIndex) => {
      if (!response.success) {
        console.error("FCM delivery failure:", {
          responseIndex,
          code: response.error?.code,
          message: response.error?.message,
        });
      }
    });
  }
}

export async function sendPushToUser({
  userId,
  title,
  body,
  link,
}: {
  userId: string;
  title: string;
  body: string;
  link: string;
}) {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("device_push_tokens")
    .select("token")
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Could not retrieve device tokens: ${error.message}`);
  }

  const tokens = (data ?? [])
    .map((item) => item.token)
    .filter((token): token is string => typeof token === "string" && token.length > 0);

  if (tokens.length === 0) return;

  await sendPushNotification({ tokens, title, body, link });
}
