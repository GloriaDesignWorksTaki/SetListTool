import NextAuth from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email?: string | null
      name?: string | null
      image?: string | null
      /** サインアップ時に user_metadata へ保存したバンド名 */
      bandName?: string | null
      /** サインアップ時に user_metadata へ保存したジャンル */
      genre?: string | null
    }
    accessToken?: string
    refreshToken?: string
    error?: string
    isAdmin?: boolean
  }

  interface User {
    id: string
    email?: string | null
    name?: string | null
    image?: string | null
    accessToken?: string
    refreshToken?: string
    accessTokenExpiresAt?: number
    bandName?: string | null
    genre?: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    accessToken?: string
    refreshToken?: string
    accessTokenExpiresAt?: number
    error?: string
    bandName?: string | null
    genre?: string | null
  }
}
