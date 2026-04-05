import { MasterEntityPage } from '@/components/crud/MasterEntityPage'

export function MasterDepartmentsPage() {
  return (
    <MasterEntityPage
      title="部署マスタ"
      description="部署の登録・編集・削除を行います。"
      crumbs={[{ label: 'マスタ管理', to: '/masters/customers' }, { label: '部署' }]}
      apiPath="/api/masters/departments"
      fields={[
        { key: 'name', label: '部署名', type: 'text' },
        { key: 'code', label: 'コード', type: 'text' },
      ]}
      columns={[
        { key: 'code', header: 'コード' },
        { key: 'name', header: '部署名' },
      ]}
      emptyLabel="部署マスタにデータがありません。"
    />
  )
}
