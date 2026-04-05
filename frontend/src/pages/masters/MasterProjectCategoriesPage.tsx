import { MasterEntityPage } from '@/components/crud/MasterEntityPage'

export function MasterProjectCategoriesPage() {
  return (
    <MasterEntityPage
      title="プロジェクト分類マスタ"
      crumbs={[{ label: 'マスタ管理', to: '/masters/customers' }, { label: '分類' }]}
      apiPath="/api/masters/project-categories"
      fields={[{ key: 'name', label: '分類名', type: 'text' }]}
      columns={[{ key: 'name', header: '分類名' }]}
      emptyLabel="分類マスタにデータがありません。"
    />
  )
}
