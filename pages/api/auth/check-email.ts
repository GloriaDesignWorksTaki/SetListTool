import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";

/** Props for CheckEmailResponse Component */
type CheckEmailResponse = {
  exists: boolean;
  error?: string;
  errorCode?:
    | "method_not_allowed"
    | "email_required"
    | "missing_supabase_url"
    | "missing_service_role_key"
    | "supabase_admin_error"
    | "unexpected_error";
};

/** Supabase URL */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
/** Service Role Key */
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Check Email
 * @param req - リクエスト
 * @param res - レスポンス
 * @returns Check Email
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<CheckEmailResponse>
) {
  /** メソッドがPOSTでない場合 */
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      exists: false,
      error: "Method not allowed",
      errorCode: "method_not_allowed",
    });
  }
  /** メールアドレスの取得 */
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  if (!email) {
    return res.status(400).json({
      exists: false,
      error: "email is required",
      errorCode: "email_required",
    });
  }
  /** Supabase URLがない場合 */
  if (!supabaseUrl) {
    return res.status(500).json({
      exists: false,
      error: "NEXT_PUBLIC_SUPABASE_URL is missing",
      errorCode: "missing_supabase_url",
    });
  }
  /** Service Role Keyがない場合 */
  if (!serviceRoleKey) {
    return res.status(500).json({
      exists: false,
      error: "SUPABASE_SERVICE_ROLE_KEY is missing",
      errorCode: "missing_service_role_key",
    });
  }
  /** エラーの処理 */
  try {
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    /** メールアドレスの正規化 */
    const normalizedEmail = email.toLowerCase();
    /** ページごとのユーザー数 */
    const perPage = 200;
    /** ページ */
    let page = 1;
    /** ユーザーの取得 */
    while (true) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
      /** エラーがある場合 */
      if (error) {
        /** エラーを投げる */
        return res.status(500).json({
          exists: false,
          error: error.message,
          errorCode: "supabase_admin_error",
        });
      }
      /** ユーザーの取得 */
      const users = data?.users ?? [];
      /** ユーザーが存在するかどうか */
      const exists = users.some((user) => user.email?.toLowerCase() === normalizedEmail);
      /** ユーザーが存在する場合 */
      if (exists) {
        return res.status(200).json({ exists: true });
      }
      /** ユーザーが存在しない場合 */
      if (users.length < perPage) {
        break;
      }
      page += 1;
    }
    /** ユーザーが存在しない場合 */
    return res.status(200).json({ exists: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unexpected error";
    return res.status(500).json({
      exists: false,
      error: message,
      errorCode: "unexpected_error",
    });
  }
}
