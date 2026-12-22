import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import SongCard from "@/components/atoms/SongCard";
import { MCCard } from "@/components/atoms/MCCard";
import { Button } from "@/components/atoms/Button";
import { IoMdRemoveCircle } from "react-icons/io";
import { useLocale } from "@/contexts/LocaleContext";

/** Props for SortableItem Component */
type SortableItemProps = {
  id: string; //アイテムID
  onAddToSetlist: (songId: string, songToAdd: string) => void; //セットリストに追加
  onRemoveFromSetlist: (id: string) => void; //セットリストから削除
  isInSetlist: boolean; //セットリストに含まれているかどうか
  index: number; //インデックス
  order: number; //順番
  isMC?: boolean; //MCかどうか
  content: string; //内容
};

/**
 * SortableItem Component
 * @param id - アイテムID
 * @param onAddToSetlist - セットリストに追加
 * @param onRemoveFromSetlist - セットリストから削除
 * @param isInSetlist - セットリストに含まれているかどうか
 * @param index - インデックス
 * @param order - 順番
 * @param isMC - MCかどうか
 * @param content - 内容
 * @returns SortableItem Component
 */
export const SortableItem = ({
  id,
  onAddToSetlist,
  onRemoveFromSetlist,
  isInSetlist,
  index,
  order,
  isMC,
  content,
}: SortableItemProps) => {
  const { t } = useLocale();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  /** スタイル */
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  /** 削除 */
  const handleRemove = () => {
    onRemoveFromSetlist(id);
  };
  /** Render */
  return (
    <div className={`sortableItem no-select ${isDragging ? 'dragging' : ''}`}>
      {order !== undefined && <span className="sortableItemOrder">{isMC ? 'MC' : order}</span>}
      <div className={`sortableItemContent no-select draggable ${isDragging ? 'dragging' : ''}`} ref={setNodeRef} style={style} {...attributes} {...listeners}>
        {isMC ? (
          <MCCard
            mc={{
              id,
              type: 'MC',
              title: content,
            }}
            isDragging={isDragging}
          />
        ) : (
          <SongCard id={id} song={content} isInSetlist={isInSetlist} onDelete={isInSetlist ? undefined : () => onRemoveFromSetlist(id)} onAddToSetlist={isInSetlist ? undefined : onAddToSetlist} buttonLabel={isInSetlist ? "" : t("home.addToSetlist")} index={index} showIndex={false} />
        )}
      </div>
      <Button className="RemoveFromSetlistButton secondary" onClick={handleRemove} text={t("home.remove")} icon={<IoMdRemoveCircle />} />
    </div>
  );
};
