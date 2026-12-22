// セットリストアイテム型
export type SetlistItem = {
  id: string;
  type: 'song' | 'mc';
  content: string;
  order: number;
  songId?: string; // ライブラリ曲のID。古いデータでは未設定のことがある
};

// 曲型
export type Song = {
  id: string;
  title: string;
  band_id: string;
};
// バンド型
export type Band = {
  id: string;
  name: string;
  logo_url: string | null;
  user_id: string;
  created_at: string;
  updated_at?: string; // オプショナル（テーブルに存在しない可能性があるため）
  genre?: string | null; // バンドジャンル
};