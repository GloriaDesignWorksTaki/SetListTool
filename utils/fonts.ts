import { Font } from '@react-pdf/renderer'
import { logger } from '@/utils/logger'

// フォント登録済みフラグ
let fontsRegistered = false

/** PDF生成用の日本語フォントを登録 */
export const registerFonts = () => {
  if (fontsRegistered) {
    return
  }

  try {
    Font.register({
      family: 'Zen Kaku Gothic New',
      fonts: [
        {
          src: '/font/ZenKakuGothicNew-Regular.ttf',
          fontWeight: 'normal',
        },
        {
          src: '/font/ZenKakuGothicNew-Bold.ttf',
          fontWeight: 'bold',
        },
      ],
    })
    fontsRegistered = true
  } catch (error) {
    logger.error('PDFフォント登録エラー:', error)
    throw error
  }
}
