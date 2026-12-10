import BlogEditor from '../blog-editor'

export const metadata = { title: 'Edit Blog Post | Admin' }

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <BlogEditor postId={id} />
}
