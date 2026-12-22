import type { NextApiRequest, NextApiResponse } from "next"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/pages/api/auth/[...nextauth]"
import { getSupabaseAdmin } from "@/utils/supabaseAdmin"

/** Props for DeleteAccountResponse Component */
type DeleteAccountResponse = {
  ok: boolean
  error?: string
}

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
      error: '確認のため confirm に "DELETE" を送ってください',
    })
  }
  /** エラーの処理 */
  try {
    const admin = getSupabaseAdmin()
    /** アプリデータの削除 */
    const { data: bands } = await admin.from("bands").select("id").eq("user_id", userId)
    const bandIds = (bands ?? []).map((b) => b.id)
    /** バンドがある場合 */
    if (bandIds.length > 0) {
      /** セットリストの削除 */
      const { error: setlistsError } = await admin
        .from("setlists")
        .delete()
        .in("band_id", bandIds)
      /** セットリストの削除に失敗した場合 */
      if (setlistsError) {
        return res.status(500).json({
          ok: false,
          error: `セットリスト削除に失敗しました: ${setlistsError.message}`,
        })
      }
      /** 曲の削除 */
      const { error: songsError } = await admin
        .from("songs")
        .delete()
        .in("band_id", bandIds)
      if (songsError) {
        return res.status(500).json({
          ok: false,
          error: `曲削除に失敗しました: ${songsError.message}`,
        })
      }
      /** バンドの削除 */
      const { error: bandsError } = await admin
        .from("bands")
        .delete()
        .eq("user_id", userId)
      if (bandsError) {
        return res.status(500).json({
          ok: false,
          error: `バンド削除に失敗しました: ${bandsError.message}`,
        })
      }
    } else {
      /** セットリストの削除 */
      const { error: setlistsError } = await admin
        .from("setlists")
        .delete()
        .eq("user_id", userId)
      if (setlistsError) {
        return res.status(500).json({
          ok: false,
          error: `セットリスト削除に失敗しました: ${setlistsError.message}`,
        })
      }
      /** バンドの削除 */
      const { error: bandsError } = await admin
        .from("bands")
        .delete()
        .eq("user_id", userId)
      if (bandsError) {
        return res.status(500).json({
          ok: false,
          error: `バンド削除に失敗しました: ${bandsError.message}`,
        })
      }
    }
    /** ユーザーの削除 */
    const { error: deleteUserError } = await admin.auth.admin.deleteUser(userId)
    if (deleteUserError) {
      return res.status(500).json({
        ok: false,
        error: `アカウント削除に失敗しました: ${deleteUserError.message}`,
      })
    }
    return res.status(200).json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "unexpected error"
    return res.status(500).json({ ok: false, error: message })
  }
}
