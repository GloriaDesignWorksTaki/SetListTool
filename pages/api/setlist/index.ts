import type { NextApiRequest, NextApiResponse } from "next"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/pages/api/auth/[...nextauth]"
import { getSupabaseAdmin } from "@/utils/supabaseAdmin"
import { parseOptionalText, parseSetlistItems } from "@/utils/setlistValidation"

type SetlistBody = {
  bandId?: string
  items?: unknown
  eventDate?: unknown
  venue?: unknown
  eventTitle?: unknown
}

const isMissingTableError = (error: { code?: string; message?: string } | null) => {
  if (!error) return false
  const code = error.code || ""
  const message = (error.message || "").toLowerCase()
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("could not find the table")
  )
}

const ensureBandOwnership = async (bandId: string, userId: string) => {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("bands")
    .select("id")
    .eq("id", bandId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) {
    throw new Error(error.message || "バンド確認に失敗しました")
  }
  return Boolean(data)
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session?.user?.id) {
    return res.status(401).json({ error: "Unauthorized" })
  }

  const userId = session.user.id

  try {
    if (req.method === "GET") {
      const bandId = typeof req.query.bandId === "string" ? req.query.bandId : ""
      if (!bandId) {
        return res.status(400).json({ error: "bandId is required" })
      }

      const owned = await ensureBandOwnership(bandId, userId)
      if (!owned) {
        return res.status(403).json({ error: "Forbidden" })
      }

      const admin = getSupabaseAdmin()
      const { data, error } = await admin
        .from("setlists")
        .select("id, band_id, user_id, items, event_date, venue, event_title, updated_at")
        .eq("band_id", bandId)
        .maybeSingle()

      if (error) {
        if (isMissingTableError(error)) {
          // テーブル未作成時は失敗として返し、ローカル保存で成功扱いにしない
          return res.status(503).json({ error: "setlists table is missing", code: "missing_table" })
        }
        return res.status(500).json({ error: error.message || "fetch failed" })
      }

      return res.status(200).json({
        setlist: data
          ? {
              ...data,
              items: Array.isArray(data.items) ? data.items : [],
            }
          : null,
      })
    }

    if (req.method === "PUT" || req.method === "POST") {
      const body = (req.body || {}) as SetlistBody
      const bandId = typeof body.bandId === "string" ? body.bandId : ""
      if (!bandId) {
        return res.status(400).json({ error: "bandId is required" })
      }

      const items = parseSetlistItems(body.items ?? [])
      if (!items) {
        return res.status(400).json({ error: "invalid setlist items" })
      }

      const eventDate = body.eventDate == null || body.eventDate === ""
        ? null
        : parseOptionalText(body.eventDate)
      const venue = body.venue == null || body.venue === ""
        ? null
        : parseOptionalText(body.venue)
      const eventTitle = body.eventTitle == null || body.eventTitle === ""
        ? null
        : parseOptionalText(body.eventTitle)

      if (
        (body.eventDate != null && body.eventDate !== "" && eventDate == null) ||
        (body.venue != null && body.venue !== "" && venue == null) ||
        (body.eventTitle != null && body.eventTitle !== "" && eventTitle == null)
      ) {
        return res.status(400).json({ error: "invalid setlist fields" })
      }

      const owned = await ensureBandOwnership(bandId, userId)
      if (!owned) {
        return res.status(403).json({ error: "Forbidden" })
      }

      const admin = getSupabaseAdmin()
      const { error } = await admin.from("setlists").upsert(
        {
          band_id: bandId,
          user_id: userId,
          items,
          event_date: eventDate,
          venue,
          event_title: eventTitle,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "band_id" }
      )

      if (error) {
        if (isMissingTableError(error)) {
          // テーブル未作成時は失敗として返し、クライアントは sessionStorage に保持する
          return res.status(503).json({ error: "setlists table is missing", code: "missing_table" })
        }
        return res.status(500).json({
          error: error.message || error.code || "save failed",
          code: error.code,
        })
      }

      return res.status(200).json({ ok: true })
    }

    res.setHeader("Allow", "GET, PUT, POST")
    return res.status(405).json({ error: "Method not allowed" })
  } catch (error) {
    const message = error instanceof Error ? error.message : "unexpected error"
    return res.status(500).json({ error: message })
  }
}
