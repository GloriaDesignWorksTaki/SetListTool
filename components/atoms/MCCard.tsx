import React from 'react';

/** Props for MCCard Component */
type MCCardProps = {
  mc: {
    type: string; //タイプ
    title: string; //タイトル
    id: string; //ID
  };
  onRemove: (id: string) => void; //削除処理
  isDragging?: boolean;
}

/** MCCard Component */
export const MCCard: React.FC<MCCardProps> = ({ mc, onRemove, isDragging = false }) => {
  return (
    <div className={`mcCard no-select ${isDragging ? 'dragging' : ''}`}>
      <span className="mcCardTitle">{mc.type}: {mc.title}</span>
    </div>
  );
};