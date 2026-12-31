import { redirect } from 'next/navigation'

export default async function AdminBatchClassroomRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  redirect(`/admin/batches/${id}`)
}
