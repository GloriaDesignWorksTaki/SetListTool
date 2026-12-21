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
import Input from "@/components/atoms/form/Input";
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

const SetlistTool = () => {
  const [mcInput, setMcInput] = useState("");
  const { t } = useLocale();

  const {
    bandName,
    bandId: contextBandId,
    logoUrl,
    error: bandError,
    loading: bandLoading,
  } = useBand();
  const { bandId, loading: bandIdLoading } = useBandId({ createIfNotExists: true });
  const resolvedBandId = bandId ?? contextBandId;
  const { songs, addSong, updateSong, deleteSong, loading: songsLoading } = useSongs(resolvedBandId);
  const {
    setlist,
    date,
    venue,
    eventTitle,
    loading: setlistLoading,
    persistError,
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
  } = useSetlist(resolvedBandId);
  const { message: toastMessage, isVisible: isToastVisible, showToast, hideToast } = useToast();
  const { generatePDF } = usePDFGenerator();
  const [isPDFModalOpen, setIsPDFModalOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isPDFLoading, setIsPDFLoading] = useState(false);

  const pageLoading = bandLoading || bandIdLoading || songsLoading || setlistLoading;

  const sensors = useSensors(
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10,
      },
    })
  );

  useEffect(() => {
    if (!persistError) return;
    showToast(t("home.toast.setlistSaveFailed"));
    clearPersistError();
  }, [persistError, clearPersistError, showToast, t]);

  const handleAddSong = async (title: string) => {
    const result = await addSong(title);
    if (result === "added") {
      showToast(t("home.toast.songAdded", { title }));
    } else if (result === "duplicate") {
      showToast(t("home.toast.songDuplicate"));
    } else if (result === "no_band") {
      showToast(t("home.toast.noBand"));
    } else {
      showToast(t("home.toast.songAddFailed"));
    }
  };

  const handleAddToSetlist = (songToAdd: string) => {
    addSongToSetlist(songToAdd);
    showToast(t("home.toast.addedToSetlist", { title: songToAdd }));
  };

  const handleUpdateSong = async (id: string, title: string) => {
    const previous = songs.find((s) => s.id === id)?.title;
    const ok = await updateSong(id, title);
    if (ok && previous && previous !== title) {
      syncSongTitle(previous, title);
      showToast(t("home.toast.songUpdated"));
    } else if (!ok) {
      showToast(t("home.toast.songUpdateFailed"));
    }
    return ok;
  };

  const handleAddMC = () => {
    if (mcInput.trim()) {
      addMCToSetlist(mcInput);
      setMcInput("");
    }
  };

  const handleRemoveFromSetlist = (id: string) => {
    const removedItem = getRemovedItem(id);
    removeFromSetlist(id);

    if (removedItem) {
      const message =
        removedItem.type === "song"
          ? t("home.toast.removedFromSetlist", { title: removedItem.content })
          : t("home.toast.removedMcFromSetlist", { title: removedItem.content });
      showToast(message);
    }
  };

  const generateFileName = () => {
    const parts: string[] = [];
    if (bandName) parts.push(bandName.replace(/\s+/g, ""));
    if (date) parts.push(date.replace(/-/g, ""));
    if (eventTitle) {
      const sanitizedTitle = eventTitle.replace(/\s+/g, "").substring(0, 20);
      if (sanitizedTitle) parts.push(sanitizedTitle);
    }
    return parts.length > 0 ? `${parts.join("_")}.pdf` : "setlist.pdf";
  };

  const openPDFPreview = async () => {
    if (!date.trim() || !eventTitle.trim() || !venue.trim()) {
      showToast(t("home.toast.pdfFieldsRequired"));
      return;
    }
    if (setlist.length === 0) {
      showToast(t("home.toast.setlistRequired"));
      return;
    }

    setIsPDFLoading(true);
    try {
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

  const closePDFModal = () => {
    setIsPDFModalOpen(false);
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
  };

  if (pageLoading) {
    return (
      <div className="setlistLoading">
        <LoadingSpinner size="large" />
        <p>{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="setlistContent">
      <Toast message={toastMessage} isVisible={isToastVisible} onClose={hideToast} />
      <PDFPreviewModal
        isOpen={isPDFModalOpen}
        onClose={closePDFModal}
        pdfUrl={pdfUrl}
        fileName={generateFileName()}
      />

      {bandError && (
        <div className="errorMessage setlistBanner">{t("home.bandError")}</div>
      )}

      {!bandName && (
        <div className="authNotice authNoticeSuccess setlistBanner">
          <Link href="/settings">{t("home.goToSettings")}</Link>
        </div>
      )}

      <div className="container">
        <div className="block">
          <H2Title title={t("home.songTitle")} />
          <SongInput onAddSong={handleAddSong} />
        </div>
        <div className="block">
          <H2Title title={t("home.addedSongs")} />
          <div className="cardList">
            {songs.length === 0 ? (
              <p className="desc emptyState">{t("home.emptySongs")}</p>
            ) : (
              songs.map((song: Song) => (
                <SongCard
                  key={song.id}
                  id={song.id}
                  song={song.title}
                  onDelete={deleteSong}
                  onUpdate={handleUpdateSong}
                  onAddToSetlist={handleAddToSetlist}
                  buttonLabel={t("home.addToSetlist")}
                  index={0}
                  showIndex={false}
                />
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
                <SortableContext
                  id="setlist"
                  items={setlist}
                  strategy={verticalListSortingStrategy}
                >
                  {setlist.map((item, index) => (
                    <SortableItem
                      key={item.id}
                      id={item.id}
                      onAddToSetlist={handleAddToSetlist}
                      onRemoveFromSetlist={handleRemoveFromSetlist}
                      isInSetlist={true}
                      index={index}
                      order={item.type === "song" ? item.order : 0}
                      isMC={item.type === "mc"}
                      content={item.content}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>

        <div className="block">
          <H2Title title={t("home.addMc")} />
          <div className="flex gap-4">
            <Input
              value={mcInput}
              onChange={(e) => setMcInput(e.target.value)}
              placeholder={t("home.mcPlaceholder")}
            />
            <Submit onClick={handleAddMC} text={t("home.addMcButton")} icon={<FiPlus />} />
          </div>
        </div>

        <div className="block">
          <H2Title title={t("home.date")} />
          <Date value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>

        <div className="block">
          <H2Title title={t("home.eventTitle")} />
          <Input
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder={t("home.eventPlaceholder")}
            required
          />
        </div>

        <div className="block">
          <H2Title title={t("home.venue")} />
          <Input
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder={t("home.venuePlaceholder")}
            required
          />
        </div>

        <div className="block">
          <Submit
            onClick={openPDFPreview}
            text={t("home.previewPdf")}
            icon={<FaFilePdf />}
            loading={isPDFLoading}
            disabled={isPDFLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default SetlistTool;
