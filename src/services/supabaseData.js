import { supabase } from '../lib/supabase';
import { normalizeProduct } from './storage';

export const ADMIN_EMAIL = 'krishnarevanth711@gmail.com';

export function isSupabaseConfigured() {
  return Boolean(supabase);
}

function toDbProduct(p) {
  return {
    id: p.id,
    category: p.category,
    tag: p.tag,
    title: p.title,
    description: p.description,
    meta: p.meta,
    image: p.image,
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
    fabric: p.fabric,
    gsm: p.gsm,
    dimensions: p.dimensions,
    handle: p.handle,
    handle_length: p.handleLength,
    colours: p.colours,
    printing: p.printing,
    gusset: p.gusset,
    pocket: p.pocket,
    zipper: p.zipper,
    moq: p.moq,
    customization: p.customization,
    updated_at: new Date().toISOString()
  };
}

function fromDbProduct(row) {
  return normalizeProduct({
    ...row,
    handleLength: row.handle_length
  });
}

export async function fetchProductsFromSupabase() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(fromDbProduct);
}

export async function upsertProductInSupabase(product) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('products')
    .upsert(toDbProduct(product), { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return fromDbProduct(data);
}

export async function deleteProductInSupabase(id) {
  if (!supabase) return;
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function restoreProductsInSupabase(list) {
  if (!supabase) return;
  const rows = list.map(toDbProduct);
  const { error } = await supabase.from('products').upsert(rows, { onConflict: 'id' });
  if (error) throw error;
}

export async function insertEnquiryInSupabase(entry) {
  if (!supabase) return null;
  const { error } = await supabase.from('enquiries').insert({
    type: entry.type || 'quote',
    name: entry.name || 'Unnamed',
    company: entry.company || '',
    email: entry.email || '',
    phone: entry.phone || '',
    country: entry.country || '',
    interest: entry.interest || '',
    quantity: entry.quantity || '',
    message: entry.message || ''
  });
  if (error) throw error;
  return true;
}

export async function fetchEnquiriesFromSupabase() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('enquiries')
    .select('*')
    .order('received', { ascending: false })
    .limit(100);
  if (error) throw error;
  return data || [];
}

export async function clearEnquiriesInSupabase() {
  if (!supabase) return;
  const { error } = await supabase
    .from('enquiries')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw error;
}

export async function uploadProductImage(file) {
  if (!supabase || !file) throw new Error('Supabase Storage is not configured.');
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('product-images')
    .upload(path, file, { cacheControl: '3600', upsert: false });
  if (error) throw error;

  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}
