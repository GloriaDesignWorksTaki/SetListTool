import type { NextApiRequest, NextApiResponse } from "next"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/pages/api/auth/[...nextauth]"
import { getSupabaseAdmin } from "@/utils/supabaseAdmin"

/** Props for DeleteAccountResponse Component */
type DeleteAccountResponse = {
  ok: boolean
  error?: string
}

const LOGO_BUCKET = "band-logos"

/**
 * DeleteAccount Component
 * @param req - リクエスト
 * @param res - レスポンス
 * @returns DeleteAccount Component
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DeleteAccountResponse>
) {
  /** メソッドがDELETEまたはPOSTでない場合 */
  if (req.method !== "DELETE" && req.method !== "POST") {
    res.setHeader("Allow", "DELETE, POST")
    return res.status(405).json({ ok: false, error: "Method not allowed" })
  }

  /** セッションの取得 */
  const session = await getServerSession(req, res, authOptions)
  /** セッションがない場合 */
  if (!session?.user?.id) {
    return res.status(401).json({ ok: false, error: "Unauthorized" })
  }

  /** ユーザーIDの取得 */
  const userId = session.user.id
  /** 確認の取得 */
  const confirm = typeof req.body?.confirm === "string" ? req.body.confirm : ""
  if (confirm !== "DELETE") {
    return res.status(400).json({
      ok: false,
      error: 'confirm must be "DELETE"',
    })
  }

  /** エラーの処理 */
  try {
    const admin = getSupabaseAdmin()

    const { data: logoFiles } = await admin.storage.from(LOGO_BUCKET).list(userId)
    const logoPaths = (logoFiles ?? []).map((file) => `${userId}/${file.name}`)
    if (logoPaths.length > 0) {
      await admin.storage.from(LOGO_BUCKET).remove(logoPaths)
    }

    // Auth user を先に消す。bands/songs/setlists は FK の ON DELETE CASCADE で落ちる。
    /** ユーザーの削除 */
    const { error: deleteUserError } = await admin.auth.admin.deleteUser(userId)
    if (deleteUserError) {
      return res.status(500).json({
        ok: false,
        error: "Failed to delete account",
      })
    }

    // FK が無い既存環境向けの掃除。失敗してもアカウント自体は消えている。
    const { data: leftoverBands } = await admin.from("bands").select("id").eq("user_id", userId)
    const leftoverBandIds = (leftoverBands ?? []).map((band) => band.id)
    /** バンドがある場合 */
    if (leftoverBandIds.length > 0) {
      /** セットリストの削除 */
      await admin.from("setlists").delete().in("band_id", leftoverBandIds)
      /** 曲の削除 */
      await admin.from("songs").delete().in("band_id", leftoverBandIds)
    }
    /** セットリストの削除 */
    await admin.from("setlists").delete().eq("user_id", userId)
    /** バンドの削除 */
    await admin.from("bands").delete().eq("user_id", userId)

    return res.status(200).json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "unexpected error"
    return res.status(500).json({ ok: false, error: message })
  }
}
