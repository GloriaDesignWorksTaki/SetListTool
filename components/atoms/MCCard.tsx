import React from 'react';

/** Props for MCCard Component */
type MCCardProps = {
  mc: {
    type: string; //タイプ
    title: string; //タイトル
    id: string; //ID
  };
  isDragging?: boolean;
}

/** MCCard Component */
export const MCCard: React.FC<MCCardProps> = ({ mc, isDragging = false }) => {
  /** Render */
  return (
    <div className={`mcCard no-select ${isDragging ? 'dragging' : ''}`}>
      <span className="mcCardTitle">{mc.type}: {mc.title}</span>
    </div>
  );
};
