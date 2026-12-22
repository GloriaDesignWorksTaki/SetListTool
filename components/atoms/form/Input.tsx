import React from "react";

/** Props for Input Component */
type InputProps = {
  value: string; //値
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; //変更時の処理
  placeholder?: string; //プレースホルダー
  required?: boolean; //必須かどうか
}

/** Input Component */
const Input: React.FC<InputProps> = ({ value, onChange, placeholder, required }) => {
  /** Render */
  return (
    <input className="input" type="text" value={value} onChange={onChange} placeholder={placeholder} required={required} />
  );
};

export default Input;