import ProjectEditor from '../project-editor'

export const metadata = { title: 'Edit Project | Admin' }

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ProjectEditor projectId={id} />
}
