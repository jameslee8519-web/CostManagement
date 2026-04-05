import { MasterEntityPage, type FieldDef } from '@/components/crud/MasterEntityPage'

const colorOptions: FieldDef = {
  key: 'colorToken',
  label: '表示色',
  type: 'select',
  options: [
    { value: 'default', label: '標準' },
    { value: 'success', label: '成功' },
    { value: 'warning', label: '注意' },
    { value: 'danger', label: '異常' },
    { value: 'muted', label: '抑え' },
  ],
}

export function MasterCaseStatusesPage() {
  return (
    <MasterEntityPage
      title="案件状態マスタ"
      crumbs={[{ label: 'マスタ管理', to: '/masters/customers' }, { label: '案件状態' }]}
      apiPath="/api/masters/case-statuses"
      fields={[
        { key: 'name', label: '状態名', type: 'text' },
        { key: 'code', label: 'コード', type: 'text' },
        colorOptions,
      ]}
      columns={[
        { key: 'code', header: 'コード' },
        { key: 'name', header: '状態名' },
        { key: 'colorToken', header: '色' },
      ]}
      emptyLabel="案件状態マスタにデータがありません。"
    />
  )
}
