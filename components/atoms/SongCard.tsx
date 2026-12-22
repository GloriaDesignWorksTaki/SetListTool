import React, { memo, useEffect, useState } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { FiTrash2, FiPlus, FiEdit2, FiCheck, FiX } from "react-icons/fi"
import { Button } from "@/components/atoms/Button"
import { useLocale } from "@/contexts/LocaleContext"

/** Props for SongCard Component */
type SongCardProps = {
  id: string //曲のID
  song: string //曲のタイトル
  onDelete?: (songId: string) => void //削除処理
  onUpdate?: (songId: string, title: string) => Promise<boolean> | boolean //更新
  onAddToSetlist?: (song: string) => void //セットリストの追加処理
  onRemoveFromSetlist?: (song: string) => void //セットリストから除外処理
  isInSetlist?: boolean //セットリストに含まれているかどうか
  buttonLabel: string //ボタンのラベル
  index?: number //インデックス
  showIndex?: boolean //インデックスの表示有無
}

/** ポインターを停止する */
const stopPointer = (e: React.SyntheticEvent) => {
  e.stopPropagation()
}

/** Props for SongTitle Component */
type SongTitleProps = {
  song: string //曲のタイトル
  editing: boolean //編集中かどうか
  draft: string //編集中の曲のタイトル
  saving: boolean //保存中かどうか
  showIndex?: boolean //インデックスを表示するかどうか
  index?: number //インデックス
  onDraftChange: (value: string) => void //編集中の曲のタイトルを変更する
  onSave: () => void //保存する
  onCancel: () => void //キャンセルする
}

/**
 * 曲のタイトルを表示させる
 * @returns 曲のタイトルを表示するコンポーネント
 */
const SongTitle = ({
  song, //曲のタイトル
  editing, //編集中かどうか
  draft, //編集中の曲のタイトル
  saving, //保存中かどうか
  showIndex, //インデックスを表示するかどうか
  index, //インデックス
  onDraftChange, //編集中の曲のタイトルを変更する
  onSave, //保存する
  onCancel, //キャンセルする
}: SongTitleProps) => {
  /** キーを押した時の処理 */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") onSave()
    if (e.key === "Escape") onCancel()
  }

  /** Render */
  return (
    <div className="songCardMain">
      {showIndex && index !== undefined ? <span>{index + 1}. </span> : null}
      {editing ? (
        <input className="songCardEditInput" value={draft} onChange={(e) => onDraftChange(e.target.value)} onClick={stopPointer} onPointerDown={stopPointer} onKeyDown={handleKeyDown} disabled={saving} autoFocus />
      ) : (
        <span className="songCardTitle">{song}</span>
      )}
    </div>
  )
}

/** Props for SongActions Component */
type SongActionsProps = {
  song: string //曲のタイトル
  id: string //曲のID
  editing: boolean //編集中かどうか
  saving: boolean //保存中かどうか
  buttonLabel: string //ボタンのラベル
  onUpdate?: SongCardProps["onUpdate"] //更新処理
  onDelete?: SongCardProps["onDelete"] //削除処理
  onAddToSetlist?: SongCardProps["onAddToSetlist"] //セットリストの追加処理
  onStartEdit: () => void //編集開始処理
  onSave: () => void //保存処理
  onCancel: () => void //キャンセル処理
}

/**
 * 曲のアクションを表示させる
 * @returns 曲のアクションを表示するコンポーネント
 */
const SongActions = ({
  song, //曲のタイトル
  id, //曲のID
  editing, //編集中かどうか
  saving, //保存中かどうか
  buttonLabel, //ボタンのラベル
  onUpdate, //更新処理
  onDelete, //削除処理
  onAddToSetlist, //セットリストの追加処理
  onStartEdit, //編集開始処理
  onSave, //保存処理
  onCancel, //キャンセル処理
}: SongActionsProps) => {
  /** ロケールを取得 */
  const { t } = useLocale()
  /** 編集中の場合 */
  if (editing) {
    return (
      <div className="songCardActions" onPointerDown={stopPointer}>
        <Button onClick={onSave} className="AddToSetlistButton" text={t("common.save")} icon={<FiCheck />} disabled={saving} />
        <Button onClick={onCancel} className="songCardDelete secondary" text={t("common.cancel")} icon={<FiX />} disabled={saving} />
      </div>
    )
  }

  /** Render */
  return (
    <div className="songCardActions" onPointerDown={stopPointer}>
      {onUpdate && (
        <Button onClick={onStartEdit} className="songCardEdit" text={t("common.edit")} icon={<FiEdit2 />} />
      )}
      {/** 削除ボタン */}
      {onDelete && (
        <Button onClick={() => onDelete(id)} className="songCardDelete secondary" text={t("common.delete")} icon={<FiTrash2 />} />
      )}
      {onAddToSetlist && (
        <Button onClick={() => onAddToSetlist(song)} className="AddToSetlistButton" text={buttonLabel} icon={<FiPlus />} />
      )}
    </div>
  )
}

/**
 * 曲のカードを表示させる
 * @returns 曲のカードを表示するコンポーネント
 */
const SongCard: React.FC<SongCardProps> = memo(
  ({ song, onDelete, onUpdate, onAddToSetlist, isInSetlist, buttonLabel, id, index, showIndex }) => {
    /** ソート可能なコンポーネントを使用 */
    const { attributes, listeners, setNodeRef, isDragging } = useSortable({
      id,
      disabled: !isInSetlist,
    })
    /** 編集中かどうか */
    const [editing, setEditing] = useState(false)
    /** 編集中の曲のタイトル */
    const [draft, setDraft] = useState(song)
    /** 保存中かどうか */
    const [saving, setSaving] = useState(false)

    /** 編集中の曲のタイトルを更新 */
    useEffect(() => {
      if (!editing) setDraft(song)
    }, [song, editing])
    /** 編集開始 */
    const startEdit = () => {
      setDraft(song)
      setEditing(true)
    }
    /** 編集をキャンセル */
    const cancelEdit = () => {
      setDraft(song)
      setEditing(false)
    }
    /** 編集を保存 */
    const saveEdit = async () => {
      if (!onUpdate) return
      const next = draft.trim()
      if (!next || next === song) {
        setEditing(false)
        return
      }
      setSaving(true)
      try {
        const ok = await onUpdate(id, next)
        if (ok) setEditing(false)
      } finally {
        setSaving(false)
      }
    }

    /** クラス名を生成 */
    const className = [
      "songCard",
      "no-select",
      isInSetlist ? "draggable" : "songCardWithActions",
      isDragging ? "dragging" : "",
    ]
      .filter(Boolean)
      .join(" ")

    /** Render */
    return (
      <div ref={setNodeRef} {...(isInSetlist ? attributes : {})} {...(isInSetlist ? listeners : {})} className={className} >
        <SongTitle song={song} editing={editing} draft={draft} saving={saving} showIndex={showIndex} index={index} onDraftChange={setDraft} onSave={() => void saveEdit()} onCancel={cancelEdit} />
        {!isInSetlist && (
          <SongActions song={song} id={id} editing={editing} saving={saving} buttonLabel={buttonLabel} onUpdate={onUpdate} onDelete={onDelete} onAddToSetlist={onAddToSetlist} onStartEdit={startEdit} onSave={() => void saveEdit()} onCancel={cancelEdit} />
        )}
      </div>
    )
  }
)

export default SongCard
