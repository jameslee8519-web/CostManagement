import { useEffect, useState } from 'react'

import { MasterEntityPage, type FieldDef } from '@/components/crud/MasterEntityPage'
import { Skeleton } from '@/components/ui/skeleton'
import { apiGet } from '@/lib/api'
import type { Lookups } from '@/types/domain'

export function MasterPersonsPage() {
  const [fields, setFields] = useState<FieldDef[] | null>(null)

  useEffect(() => {
    void apiGet<Lookups>('/api/lookups').then((l) => {
      setFields([
        { key: 'name', label: '氏名', type: 'text' },
        { key: 'email', label: 'メール', type: 'text' },
        { key: 'roleTitle', label: '役職/ロール', type: 'text' },
        {
          key: 'departmentId',
          label: '部署',
          type: 'select',
          options: l.departments.map((d) => ({ value: String(d.id), label: d.name })),
        },
      ])
    })
  }, [])

  if (!fields) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <MasterEntityPage
      title="要員マスタ"
      description="社内要員の登録・編集・削除を行います。"
      crumbs={[{ label: 'マスタ管理', to: '/masters/customers' }, { label: '要員' }]}
      apiPath="/api/masters/persons"
      fields={fields}
      columns={[
        { key: 'name', header: '氏名' },
        { key: 'email', header: 'メール' },
        { key: 'roleTitle', header: '役職' },
        { key: 'departmentId', header: '部署ID' },
      ]}
      emptyLabel="要員マスタにデータがありません。"
    />
  )
}
