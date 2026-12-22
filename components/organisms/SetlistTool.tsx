import { useEffect, useState } from "react";
import Link from "next/link";
import { DndContext, TouchSensor, MouseSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useBand } from "@/contexts/BandContext";
import { SongInput } from "@/components/molecules/SongInput";
import { SortableItem } from "@/components/molecules/SortableItem";
import SongCard from "@/components/atoms/SongCard";
import H2Title from "@/components/atoms/H2Title";
import Date from "@/components/atoms/form/Date";
import { Input } from "@/components/atoms/Input";
import Submit from "@/components/atoms/form/Submit";
import { Toast } from "@/components/atoms/Toast";
import { PDFPreviewModal } from "@/components/atoms/PDFPreviewModal";
import { LoadingSpinner } from "@/components/atoms/LoadingSpinner";
import { FiPlus } from "react-icons/fi";
import { FaFilePdf } from "react-icons/fa";
import { useBandId } from "@/hooks/useBandId";
import { useSongs } from "@/hooks/useSongs";
import { useSetlist } from "@/hooks/useSetlist";
import { useToast } from "@/hooks/useToast";
import { usePDFGenerator } from "@/hooks/usePDFGenerator";
import { useLocale } from "@/contexts/LocaleContext";
import { Song } from "@/types";

/**
 * SetlistTool Component
 * @returns SetlistTool Component
 */
export const SetlistTool = () => {
  const [mcInput, setMcInput] = useState(""); // MC入力
  const { t } = useLocale(); // ロケール
  const {
    bandName,
    bandId: contextBandId,
    logoUrl,
    error: bandError,
    loading: bandLoading,
  } = useBand();
  const { bandId, loading: bandIdLoading } = useBandId({ createIfNotExists: true });
  const resolvedBandId = bandId ?? contextBandId;
  const { songs, addSong, updateSong, deleteSong, loading: songsLoading, loadError: songsLoadError, refreshSongs } = useSongs(resolvedBandId);
  const {
    setlist,
    date,
    venue,
    eventTitle,
    loading: setlistLoading,
    persistError,
    loadError: setlistLoadError,
    clearPersistError,
    setDate,
    setVenue,
    setEventTitle,
    addSongToSetlist,
    addMCToSetlist,
    removeFromSetlist,
    handleDragEnd,
    getRemovedItem,
    syncSongTitle,
    syncSongs,
    removeSongFromSetlist,
  } = useSetlist(resolvedBandId);
  const { message: toastMessage, isVisible: isToastVisible, showToast, hideToast } = useToast();
  const { generatePDF } = usePDFGenerator();
  const [isPDFModalOpen, setIsPDFModalOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isPDFLoading, setIsPDFLoading] = useState(false);

  const pageLoading = bandLoading || bandIdLoading || songsLoading || setlistLoading;

  /** センサー */
  const sensors = useSensors(
    /** タッチセンサー */
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    /** マウスセンサー */
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10,
      },
    })
  );

  /** 永続化エラーがある場合 */
  useEffect(() => {
    if (!persistError) return;
    showToast(t("home.toast.setlistSaveFailed"));
    clearPersistError();
  }, [persistError, clearPersistError, showToast, t]);

  /** 曲を追加 */
  const handleAddSong = async (title: string) => {
    const result = await addSong(title);
    if (result === "added") {
      /** 曲を追加成功 */
      showToast(t("home.toast.songAdded", { title }));
      return true;
    }
    if (result === "duplicate") {
      /** 曲を追加成功 */
      showToast(t("home.toast.songDuplicate"));
    } else if (result === "no_band") {
      /** バンドが存在しない場合 */
      showToast(t("home.toast.noBand"));
    } else {
      /** 曲を追加失敗 */
      showToast(t("home.toast.songAddFailed"));
    }
    return false;
  };

  /**
   * 曲をセットリストに追加
   * @param songToAdd - 追加する曲
   * @returns 曲をセットリストに追加成功かどうか
   */
  const handleAddToSetlist = (songId: string, songToAdd: string) => {
    addSongToSetlist({ id: songId, title: songToAdd });
    /** 曲をセットリストに追加成功 */
    showToast(t("home.toast.addedToSetlist", { title: songToAdd }));
  };

  /**
   * 曲を更新
   * @param id - 曲ID
   * @param title - 曲名
   * @returns 曲を更新成功かどうか
   */
  const handleUpdateSong = async (id: string, title: string) => {
    const previous = songs.find((s) => s.id === id)?.title; // 更新前の曲名
    /** 曲を更新 */
    const ok = await updateSong(id, title);
    if (ok && previous && previous !== title) {
      /** 曲を同期 */
      syncSongTitle(id, title);
      /** 曲を更新成功 */
      showToast(t("home.toast.songUpdated"));
    } else if (!ok) {
      /** 曲を更新失敗 */
      showToast(t("home.toast.songUpdateFailed"));
    }
    return ok;
  };

  /**
   * 曲をライブラリから削除
   * @param id - 曲ID
   */
  const handleDeleteSong = async (id: string) => {
    const song = songs.find((item) => item.id === id)
    const ok = await deleteSong(id)
    if (ok && song) {
      removeSongFromSetlist(id, song.title, songs.filter((item) => item.id !== id))
    }
  }

  /**
   * MCを追加
   * @returns MCを追加成功かどうか
   */
  const handleAddMC = () => {
    /** MCが入力されている場合 */
    if (mcInput.trim()) {
      addMCToSetlist(mcInput);
      /** MC入力をクリア */
      setMcInput("");
    }
  };

  /**
   * 曲をセットリストから削除
   * @param id - 削除する曲ID
   * @returns 曲をセットリストから削除成功かどうか
   */
  const handleRemoveFromSetlist = (id: string) => {
    const removedItem = getRemovedItem(id); // 削除されたアイテム
    /** 曲をセットリストから削除 */
    removeFromSetlist(id);

    /** 削除されたアイテムがある場合 */
    if (removedItem) {
      const message =
        removedItem.type === "song"
          ? t("home.toast.removedFromSetlist", { title: removedItem.content })
          : t("home.toast.removedMcFromSetlist", { title: removedItem.content });
      /** メッセージを表示 */
      showToast(message);
    }
  };

  /**
   * ファイル名を生成
   * @returns ファイル名
   */
  const generateFileName = () => {
    /** パーツ */
    const parts: string[] = [];
    /** バンド名がある場合 */
    if (bandName) parts.push(bandName.replace(/\s+/g, ""));
    /** 日付がある場合 */
    if (date) parts.push(date.replace(/-/g, ""));
    /** イベントタイトルがある場合 */
    if (eventTitle) {
      /** イベントタイトルをサニタイズ */
      const sanitizedTitle = eventTitle.replace(/\s+/g, "").substring(0, 20);
      /** サニタイズされたイベントタイトルがある場合 */
      if (sanitizedTitle) parts.push(sanitizedTitle);
    }
    /** パーツがある場合 */
    return parts.length > 0 ? `${parts.join("_")}.pdf` : "setlist.pdf";
  };

  /**
   * PDFプレビューを開く
   * @returns PDFプレビューを開く成功かどうか
   */
  const openPDFPreview = async () => {
    /** 日付が入力されていない場合 */
    if (!date.trim() || !eventTitle.trim() || !venue.trim()) {
      /** メッセージを表示 */
      showToast(t("home.toast.pdfFieldsRequired"));
      return;
    }
    /** セットリストが空の場合 */
    if (setlist.length === 0) {
      /** メッセージを表示 */
      showToast(t("home.toast.setlistRequired"));
      return;
    }

    /** ローディング中 */
    setIsPDFLoading(true);
    try {
      /** PDFを生成 */
      const url = await generatePDF({
        name: bandName,
        date,
        venue,
        setlist,
        eventTitle,
        logoUrl,
      });
      setPdfUrl(url);
      setIsPDFModalOpen(true);
    } catch {
      showToast(t("home.toast.pdfFailed"));
    } finally {
      setIsPDFLoading(false);
    }
  };

  /**
   * PDFプレビューを閉じる
   * @returns PDFプレビューを閉じる成功かどうか
   */
  const closePDFModal = () => {
    /** PDFプレビューを閉じる */
    setIsPDFModalOpen(false);
    /** PDF URLがある場合 */
    if (pdfUrl) {
      /** PDF URLを破棄 */
      URL.revokeObjectURL(pdfUrl);
      /** PDF URLをクリア */
      setPdfUrl(null);
    }
  };

  useEffect(() => {
    if (songsLoading || setlistLoading || songsLoadError || setlistLoadError) return
    syncSongs(songs)
  }, [songs, songsLoading, setlistLoading, songsLoadError, setlistLoadError, syncSongs])

  /** ページがローディング中の場合 */
  if (pageLoading) {
    return (
      <div className="setlistLoading">
        <LoadingSpinner size="large" />
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  /** Render */
  return (
    <div className="setlistContent">
      <Toast message={toastMessage} isVisible={isToastVisible} onClose={hideToast} />
      <PDFPreviewModal isOpen={isPDFModalOpen} onClose={closePDFModal} pdfUrl={pdfUrl} fileName={generateFileName()} />
      {bandError && (
        <div className="errorMessage setlistBanner">{t("home.bandError")}</div>
      )}
      {songsLoadError && (
        <div className="errorMessage setlistBanner">
          {t("home.songsLoadError")}{" "}
          <button type="button" className="linkButton" onClick={() => void refreshSongs()}>
            {t("home.retry")}
          </button>
        </div>
      )}
      {setlistLoadError && (
        <div className="errorMessage setlistBanner">{t("home.setlistLoadError")}</div>
      )}
      {!bandName && (
        <div className="authNotice authNoticeSuccess setlistBanner">
          <Link href="/settings">{t("home.goToSettings")}</Link>
        </div>
      )}
      {/** 曲一覧 */}
      <div className="container">
        <div className="block">
          <H2Title title={t("home.songTitle")} />
          <SongInput onAddSong={handleAddSong} />
        </div>
        {/** 追加された曲一覧 */}
        <div className="block">
          <H2Title title={t("home.addedSongs")} />
          <div className="cardList">
            {/** 曲がない場合 */}
            {songsLoadError ? null : songs.length === 0 ? (
              /** メッセージを表示 */
              <p className="desc emptyState">{t("home.emptySongs")}</p>
            ) : (
              songs.map((song: Song) => (
                <SongCard key={song.id} id={song.id} song={song.title} onDelete={(songId) => void handleDeleteSong(songId)} onUpdate={handleUpdateSong} onAddToSetlist={handleAddToSetlist} buttonLabel={t("home.addToSetlist")} index={0} showIndex={false} />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="container">
        <div className="block">
          <H2Title title={t("home.setlist")} />
          <div className="cardList setlistCardList">
            {setlist.length === 0 ? (
              <p className="desc emptyState">{t("home.emptySetlist")}</p>
            ) : (
              <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                <SortableContext id="setlist" items={setlist} strategy={verticalListSortingStrategy} >
                  {setlist.map((item, index) => (
                    <SortableItem key={item.id} id={item.id} onAddToSetlist={handleAddToSetlist} onRemoveFromSetlist={handleRemoveFromSetlist} isInSetlist={true} index={index} order={item.type === "song" ? item.order : 0} isMC={item.type === "mc"} content={item.content} />
                  ))}
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>
        {/** MC追加 */}
        <div className="block">
          <H2Title title={t("home.addMc")} />
          <div className="flex gap-4">
            <Input value={mcInput} onChange={(e) => setMcInput(e.target.value)} placeholder={t("home.mcPlaceholder")} />
            <Submit onClick={handleAddMC} text={t("home.addMcButton")} icon={<FiPlus />} />
          </div>
        </div>
        {/** 日付 */}
        <div className="block">
          <H2Title title={t("home.date")} />
          <Date value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        {/** イベントタイトル */}
        <div className="block">
          <H2Title title={t("home.eventTitle")} />
          <Input value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder={t("home.eventPlaceholder")} required />
        </div>
        {/** 会場 */}
        <div className="block">
          <H2Title title={t("home.venue")} />
          <Input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder={t("home.venuePlaceholder")} required />
        </div>
        {/** PDFプレビュー */}
        <div className="block">
          <Submit onClick={openPDFPreview} text={t("home.previewPdf")} icon={<FaFilePdf />} loading={isPDFLoading} disabled={isPDFLoading} />
        </div>
      </div>
    </div>
  );
};

export default SetlistTool;
