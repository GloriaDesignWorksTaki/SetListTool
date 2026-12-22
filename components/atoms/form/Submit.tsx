import React from "react";
import { useLocale } from "@/contexts/LocaleContext";

/** Props for Submit Component */
type SubmitProps = {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; //クリック時の処理
  text: string; //テキスト
  icon?: React.ReactNode; //アイコン
  loading?: boolean; //ローディングかどうか
  disabled?: boolean; //無効かどうか
}

/** Submit Component */
const SubmitButton: React.FC<SubmitProps> = ({ onClick, text, icon, loading = false, disabled = false }) => {
  const { t } = useLocale();
  /** Render */
  return (
    <button
      className={`submitButton ${loading ? 'loading' : ''}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {!loading && icon}
      <span>{loading ? t('auth.processing') : text}</span>
    </button>
  );
};

export default SubmitButton;
