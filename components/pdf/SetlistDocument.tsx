import React from 'react'
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer'
import { SetlistItem } from '@/types'

/** Props for SetlistDocument Component */
interface SetlistDocumentProps {
  name: string // バンド名
  date: string // 日付
  venue: string // 会場
  setlist: SetlistItem[] // セットリスト
  eventTitle: string // イベントタイトル
  logoUrl?: string // ロゴURL
}

/** Styles for SetlistDocument Component */
const styles = StyleSheet.create({
  /** ページスタイル */
  page: {
    padding: 15,
  },
  /** コンテナスタイル */
  container: {
    backgroundColor: 'black',
    padding: 30,
    height: '100%',
  },
  /** ヘッダーコンテナスタイル */
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    marginTop: 0,
  },
  /** ロゴスタイル */
  logo: {
    width: 'auto',
    height: 50,
    objectFit: 'contain',
  },
  /** バンド名スタイル */
  bandName: {
    fontSize: 40,
    textAlign: 'center',
    color: 'white',
    fontFamily: 'Zen Kaku Gothic New',
    fontWeight: 'bold',
  },
  /** 日付テキストスタイル */
  dateText: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 10,
    color: 'white',
    fontFamily: 'Zen Kaku Gothic New',
  },
  /** イベントタイトルスタイル */
  eventTitle: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 0,
    color: 'white',
    fontFamily: 'Zen Kaku Gothic New',
  },
  /** 会場スタイル */
  venue: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 15,
    color: 'white',
    fontFamily: 'Zen Kaku Gothic New',
    fontWeight: 'bold',
  },
  /** 曲アイテムスタイル */
  songItem: {
    fontSize: 30,
    marginBottom: 15,
    color: 'white',
    fontFamily: 'Zen Kaku Gothic New',
    fontWeight: 'bold',
  },
  /** MCアイテムスタイル */
  mcItem: {
    fontSize: 30,
    marginBottom: 15,
    color: 'white',
    padding: 5,
    fontFamily: 'Zen Kaku Gothic New',
    fontWeight: 'normal',
  },
})

/**
 * SetlistDocument Component
 * @param props - Props for SetlistDocument Component
 * @returns SetlistDocument Component
 */
export const SetlistDocument: React.FC<SetlistDocumentProps> = ({
  name,
  date,
  venue,
  setlist,
  eventTitle,
  logoUrl,
}) => (
  /** PDFドキュメント */
  <Document>
    {/** ページ */}
    <Page size="A4" style={styles.page}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          {logoUrl ? (
            <Image src={logoUrl} style={styles.logo} />
          ) : (
            <Text style={styles.bandName}>{name}</Text>
          )}
        </View>
        <Text style={styles.dateText}>{date}</Text>
        <Text style={styles.eventTitle}>{eventTitle}</Text>
        <Text style={styles.venue}>{venue}</Text>
        {setlist.map((item) => (
          <Text
            key={item.id}
            style={item.type === 'mc' ? styles.mcItem : styles.songItem}
          >
            {item.type === 'song'
              ? `${item.order}. ${item.content}`
              : `-- MC: ${item.content} --`}
          </Text>
        ))}
      </View>
    </Page>
  </Document>
)

