import React from "react";

/** Props for Date Component */
type DateProps = {
  value: string; //値
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; //変更時の処理
  placeholder?: string; //プレースホルダー
  required?: boolean; //必須かどうか
};

/** Date Component */
const Date: React.FC<DateProps> = ({ value, onChange, placeholder, required }) => {
  /** Render */
  return (
    <input className="input" type="date" value={value} onChange={onChange} placeholder={placeholder} required={required} />
  );
};

export default Date;