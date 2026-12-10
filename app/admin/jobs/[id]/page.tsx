import JobEditor from '../job-editor'

export const metadata = { title: 'Edit Job Posting | Admin' }

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <JobEditor jobId={id} />
}
