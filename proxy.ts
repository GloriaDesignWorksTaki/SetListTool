import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import { isAdminEmail } from '@/utils/adminAuth'

/**
 * Set List Toolプロキシ
 * @param req - リクエスト
 * @returns プロキシ
 */
export default withAuth(
  function proxy(req) {
    const { pathname } = req.nextUrl
    const email = req.nextauth.token?.email
    /** 管理者権限がない場合 */
    if (pathname.startsWith('/admin') && !isAdminEmail(typeof email === 'string' ? email : null)) {
      /** リダイレクト */
      return NextResponse.redirect(new URL('/', req.url))
    }
    return NextResponse.next()
  },
  {
    pages: {
      signIn: '/login',
    },
  }
)

export const config = {
  matcher: ['/', '/settings', '/admin/:path*'],
}
