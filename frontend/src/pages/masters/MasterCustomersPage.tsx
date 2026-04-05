import { MasterEntityPage } from '@/components/crud/MasterEntityPage'

export function MasterCustomersPage() {
  return (
    <MasterEntityPage
      title="顧客マスタ"
      description="顧客の登録・編集・削除を行います。"
      crumbs={[{ label: 'マスタ管理', to: '/masters/customers' }, { label: '顧客' }]}
      apiPath="/api/masters/customers"
      fields={[
        { key: 'name', label: '顧客名', type: 'text' },
        { key: 'code', label: 'コード', type: 'text' },
        { key: 'contact', label: '連絡先メモ', type: 'text' },
      ]}
      columns={[
        { key: 'code', header: 'コード' },
        { key: 'name', header: '顧客名' },
        { key: 'contact', header: '連絡先' },
      ]}
      emptyLabel="顧客マスタにデータがありません。"
    />
  )
}
