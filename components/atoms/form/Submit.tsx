import React from "react";
import { useLocale } from "@/contexts/LocaleContext";

type SubmitProps = {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  text: string;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
};

const SubmitButton: React.FC<SubmitProps> = ({ onClick, text, icon, loading = false, disabled = false }) => {
  const { t } = useLocale();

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
