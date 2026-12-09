import { supabaseAdmin } from './supabase-server'

export interface ProductSeoOverride {
  slug: string
  seo_title: string | null
  seo_description: string | null
  seo_canonical: string | null
  seo_robots: string | null
  og_title: string | null
  og_description: string | null
  og_image: string | null
  twitter_title: string | null
  twitter_description: string | null
  twitter_image: string | null
  updated_at: string | null
}

function isMissingTable(msg: string): boolean {
  return msg.includes('42P01') || /does not exist/i.test(msg)
}

export async function getProductSeoOverride(slug: string): Promise<ProductSeoOverride | null> {
  const { data, error } = await supabaseAdmin
    .from('product_seo_overrides')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // not found
    if (isMissingTable(error.message)) return null
    console.error('[product-seo] get error:', error.message)
    return null
  }
  return data as ProductSeoOverride
}

export async function upsertProductSeoOverride(
  slug: string,
  override: Omit<ProductSeoOverride, 'slug' | 'updated_at'>,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabaseAdmin
    .from('product_seo_overrides')
    .upsert(
      {
        slug,
        ...override,
        updated_at: new Date().toISOString(),
        updated_by: userId
      },
      { onConflict: 'slug' }
    )

  if (error) {
    if (isMissingTable(error.message)) {
      return { success: false, error: 'product_seo_overrides table not created yet — run the migration first' }
    }
    console.error('[product-seo] upsert error:', error.message)
    return { success: false, error: error.message }
  }
  return { success: true }
}
