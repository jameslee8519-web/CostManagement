import { ClipboardList, Download, Settings2, Shield, Users } from 'lucide-react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardContent } from '@/components/ui/card'

const items = [
  { title: 'ユーザー管理', desc: 'アカウントの追加・停止・パスワードリセット', icon: Users },
  { title: 'ロール・権限', desc: 'メニューと操作権限の割当', icon: Shield },
  { title: 'インポート／エクスポート', desc: 'CSV 等の一括取込・出力', icon: Download },
  { title: 'ログ参照', desc: '操作履歴と監査ログの検索', icon: ClipboardList },
  { title: 'システム設定', desc: '表示・通知・連携設定', icon: Settings2 },
]

export function SystemPage() {
  return (
    <div>
      <PageHeader
        title="システム機能"
        description="管理系機能への入口です（本デモでは画面のみ）。"
        crumbs={[{ label: 'システム機能' }]}
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => {
          const Icon = it.icon
          return (
            <button
              key={it.title}
              type="button"
              className="text-left transition-colors hover:bg-accent/40"
              onClick={() => alert('デモ：この機能は未実装の入口のみです。')}
            >
              <Card className="h-full cursor-pointer">
                <CardContent className="flex gap-3 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-card-border bg-accent/50">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold">{it.title}</h3>
                    <p className="mt-1 text-[12px] text-muted">{it.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </button>
          )
        })}
      </div>
    </div>
  )
}
