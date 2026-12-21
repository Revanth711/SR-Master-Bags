-- ============================================================================
-- SR Master Bags — Supabase Schema, RLS Policies & Seed Data
-- Admin email: krishnarevanth711@gmail.com
-- ============================================================================

-- 1. PRODUCTS TABLE
create table if not exists public.products (
  id text primary key,
  category text not null default 'tote',
  tag text not null default 'Cotton Tote Bags',
  title text not null,
  description text not null,
  meta text default 'Custom sizes · Bulk enquiries welcome',
  image text default '',
  gallery jsonb not null default '[]'::jsonb,
  fabric text default 'Confirm on enquiry',
  gsm text default 'Confirm on enquiry',
  dimensions text default 'Custom / confirm on enquiry',
  handle text default 'Confirm on enquiry',
  handle_length text default 'Confirm on enquiry',
  colours text default 'Natural & custom options',
  printing text default 'Confirm on enquiry',
  gusset text default 'Confirm on enquiry',
  pocket text default 'Optional — confirm on enquiry',
  zipper text default 'Optional — confirm on enquiry',
  moq text default 'Confirm MOQ on enquiry',
  customization text default 'Discuss specification with our team',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_created_at on public.products (created_at desc);

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

alter table public.products enable row level security;

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert products" on public.products;
create policy "Admin can insert products"
  on public.products
  for insert
  to authenticated
  with check (((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com');

drop policy if exists "Admin can update products" on public.products;
create policy "Admin can update products"
  on public.products
  for update
  to authenticated
  using (((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com')
  with check (((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com');

drop policy if exists "Admin can delete products" on public.products;
create policy "Admin can delete products"
  on public.products
  for delete
  to authenticated
  using (((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com');

-- 2. ENQUIRIES TABLE
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'quote',
  name text not null,
  company text default '',
  email text default '',
  phone text default '',
  country text default '',
  interest text default '',
  quantity text default '',
  message text default '',
  received timestamptz not null default now()
);

create index if not exists idx_enquiries_received on public.enquiries (received desc);

grant insert on public.enquiries to anon, authenticated;
grant select, delete on public.enquiries to authenticated;

alter table public.enquiries enable row level security;

drop policy if exists "Public can insert enquiries" on public.enquiries;
create policy "Public can insert enquiries"
  on public.enquiries
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can read enquiries" on public.enquiries;
create policy "Admin can read enquiries"
  on public.enquiries
  for select
  to authenticated
  using (((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com');

drop policy if exists "Admin can delete enquiries" on public.enquiries;
create policy "Admin can delete enquiries"
  on public.enquiries
  for delete
  to authenticated
  using (((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com');

-- 3. STORAGE BUCKET FOR PRODUCT IMAGES
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Admin can upload product images" on storage.objects;
create policy "Admin can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and ((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com'
  );

drop policy if exists "Admin can update product images" on storage.objects;
create policy "Admin can update product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and ((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com'
  )
  with check (
    bucket_id = 'product-images'
    and ((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com'
  );

drop policy if exists "Admin can delete product images" on storage.objects;
create policy "Admin can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and ((select auth.jwt()) ->> 'email') = 'krishnarevanth711@gmail.com'
  );

-- 4. SEED DEFAULT 12 PRODUCTS (safe to re-run)
insert into public.products (
  id, category, tag, title, description, meta, image, gallery,
  fabric, gsm, dimensions, handle, handle_length, colours, printing,
  gusset, pocket, zipper, moq, customization
) values
  (
    'tote-plain', 'tote', 'Cotton Tote Bags', 'Plain Cotton Tote',
    'Versatile everyday cotton tote suited for retail packaging, bookstores, workshops and custom branding.',
    'Custom sizes · Multiple handle options', '/images/2.jpg', '["/images/2.jpg","/images/7.jpg","/images/3.jpg"]'::jsonb,
    '100% cotton (confirm weave on enquiry)', 'Custom weight — confirm on enquiry', 'Custom sizes available',
    'Self-fabric or cotton webbing', 'Short or shoulder length', 'Natural unbleached & custom dyed',
    'Plain or custom logo printing', 'Flat or bottom gusset option', 'Optional inner or outer pocket',
    'Open top (optional closure)', 'Confirm MOQ on enquiry', 'Dimensions, fabric weight, handles & branding'
  ),
  (
    'tote-printed', 'printed', 'Custom Printed Bags', 'Printed Cotton Tote',
    'Reusable cotton totes customized with your brand artwork, campaign message or retail graphic.',
    'Custom print · Bulk order ready', '/images/18.jpg', '["/images/18.jpg","/images/6.jpg","/images/12.jpg"]'::jsonb,
    'Cotton & canvas options', 'Confirm fabric weight on enquiry', 'Standard or custom brief',
    'Self-fabric / dyed webbing', 'Short or shoulder length', 'Natural, dyed & contrast shades',
    'Single or multi-colour print options', 'Flat, bottom or full gusset', 'Optional pocket printing',
    'Open top or optional zipper', 'Confirm MOQ on enquiry', 'Artwork placement, bag colour & print method'
  ),
  (
    'tote-gusset', 'tote', 'Cotton Tote Bags', 'Gusseted Cotton Bag',
    'Structured side and bottom gusset gives extra capacity and a stable standing base for retail and gifting.',
    'Roomy base · Wide carry handles', '/images/16.jpg', '["/images/16.jpg","/images/1.jpg","/images/9.jpg"]'::jsonb,
    '100% cotton (medium to heavy options)', 'Confirm GSM on enquiry', 'Custom width, height & gusset',
    'Wide cotton webbing or self-fabric', 'Standard shoulder length', 'Natural cream & custom dyed',
    'Optional custom branding', 'Full side & bottom gusset', 'Optional inner slip pocket',
    'Optional zipper or snap closure', 'Confirm MOQ on enquiry', 'Gusset depth, handle width & lining options'
  ),
  (
    'canvas-heavy', 'canvas', 'Canvas Tote Bags', 'Heavy-Duty Canvas Tote',
    'Sturdy canvas construction built for heavier books, retail merchandise, groceries and everyday repeat carry.',
    'Durable canvas · Reinforced handles', '/images/11.jpg', '["/images/11.jpg","/images/16.jpg","/images/4.jpg"]'::jsonb,
    'Cotton canvas', 'Heavyweight options — confirm on enquiry', 'Custom dimensions per order',
    'Reinforced canvas or webbing handles', 'Shoulder or hand-carry', 'Natural oatmeal & custom shades',
    'Custom logo print available', 'Bottom or full gusset', 'Optional inner or outer pocket',
    'Optional zipper closure', 'Confirm MOQ on enquiry', 'Reinforced box stitching, pockets & branding'
  ),
  (
    'canvas-premium', 'canvas', 'Canvas Tote Bags', 'Dyed Canvas Gift Tote',
    'Clean structured silhouette in dyed canvas shades for boutiques, gifting programs and corporate kits.',
    'Structured finish · Custom shades', '/images/15.jpg', '["/images/15.jpg","/images/9.jpg","/images/11.jpg"]'::jsonb,
    'Dyed cotton canvas', 'Confirm GSM on enquiry', 'Custom sizes available',
    'Matching dyed canvas handles', 'Standard shoulder length', 'Forest green & custom dyed options',
    'Logo print or plain finish', 'Structured bottom gusset', 'Front stitched pocket panel option',
    'Optional zipper or snap', 'Confirm MOQ on enquiry', 'Custom Pantone-guided shade discussion & branding'
  ),
  (
    'canvas-grocery', 'grocery', 'Grocery & Shopping Bags', 'Canvas Grocery & Market Bag',
    'Reusable fabric shopping bag designed for supermarkets, bakeries, organic stores and retail checkouts.',
    'Reusable · Everyday shopping size', '/images/5.jpg', '["/images/5.jpg","/images/1.jpg","/images/16.jpg"]'::jsonb,
    'Cotton / cotton canvas', 'Confirm strength & GSM on enquiry', 'Large shopping proportions or custom',
    'Strong shoulder or hand handles', 'Custom handle drop', 'Natural cotton & dyed options',
    'Store logo & messaging options', 'Full wide gusset for groceries', 'Optional bottle/item sleeve',
    'Open top (easy packing)', 'Confirm MOQ on enquiry', 'Load-ready stitching, base gusset & branding'
  ),
  (
    'draw-pouch', 'drawstring', 'Cotton Drawstring Bags', 'Cotton Drawstring Pouch',
    'Compact reusable pouch suitable for jewellery, apparel accessories, retail packaging and welcome kits.',
    'Compact sizes · Double cord closure', '/images/17.jpg', '["/images/17.jpg","/images/20.jpg","/images/4.jpg"]'::jsonb,
    '100% cotton', 'Light to medium — confirm on enquiry', 'Multiple custom pouch sizes',
    'Cotton drawstring cord', 'Adjustable pull closure', 'Natural cream & custom dyed',
    'Single-side or double-side logo print', 'Flat or small base option', 'None (compact pouch)',
    'Drawstring cord closure', 'Confirm MOQ on enquiry', 'Cord style, pouch sizing & branded print'
  ),
  (
    'draw-bag', 'drawstring', 'Cotton Drawstring Bags', 'Natural Drawstring Bag',
    'Larger cotton drawstring storage and kit bag for travel sets, shoes, hampers and eco-focused packaging.',
    'Multiple sizes · Reusable packaging', '/images/20.jpg', '["/images/20.jpg","/images/17.jpg","/images/3.jpg"]'::jsonb,
    '100% cotton or light canvas', 'Confirm GSM on enquiry', 'Medium to large custom sizes',
    'Braided cotton drawstring cord', 'Drawstring pull closure', 'Natural unbleached & custom shades',
    'Optional custom branding', 'Flat construction', 'Optional inner pocket',
    'Drawstring cord closure', 'Confirm MOQ on enquiry', 'Single/double cord, size & print options'
  ),
  (
    'custom-corporate', 'corporate', 'Corporate Gift Bags', 'Corporate Gift Bag',
    'Clean custom-branded bag tailored for employee onboarding kits, client gifting, seminars and company milestones.',
    'Logo branding · Gift kit ready', '/images/6.jpg', '["/images/6.jpg","/images/15.jpg","/images/12.jpg"]'::jsonb,
    'Cotton or canvas', 'Confirm GSM on enquiry', 'Custom fit for gift boxes & kits',
    'Self-fabric or cotton webbing', 'Hand-carry or shoulder', 'Natural cream & brand-matched shades',
    'Clean front or dual-side logo print', 'Bottom or box gusset', 'Optional card/pen pocket',
    'Optional zipper or snap', 'Confirm MOQ on enquiry', 'Logo placement, sizing & custom finishing'
  ),
  (
    'custom-event', 'promotional', 'Promotional Bags', 'Event & Conference Bag',
    'Practical bulk carry bag built for trade shows, exhibitions, college fests and promotional campaigns.',
    'Bulk orders · High brand visibility', '/images/12.jpg', '["/images/12.jpg","/images/18.jpg","/images/7.jpg"]'::jsonb,
    '100% cotton', 'Light to medium — confirm on enquiry', 'Document/brochure size or custom',
    'Standard shoulder or short handles', 'Custom handle drop', 'Natural & campaign-aligned colours',
    'Event logo, sponsor & theme print', 'Flat or bottom gusset', 'Optional brochure pocket',
    'Open top or optional snap', 'Confirm MOQ on enquiry', 'Event branding, batch sizing & packing'
  ),
  (
    'natural-cotton-bag', 'grocery', 'Grocery & Shopping Bags', 'Natural Unbleached Cotton Bag',
    'Simple, unbleached natural-fabric shopping bag suited for eco-conscious retailers and sustainable packaging lines.',
    'Unbleached look · Everyday reusable', '/images/9.jpg', '["/images/9.jpg","/images/4.jpg","/images/2.jpg"]'::jsonb,
    'Unbleached natural cotton', 'Confirm GSM on enquiry', 'Standard or custom size',
    'Sturdy self-fabric handles', 'Shoulder length', 'Natural unbleached cotton',
    'Optional water-based / logo print discussion', 'Bottom or side gusset', 'Optional inner slip pocket',
    'Open top', 'Confirm MOQ on enquiry', 'Custom label, size & folding style'
  ),
  (
    'private-label', 'private-label', 'Private Label Manufacturing', 'Private Label Bulk Production',
    'Cut-and-sew cotton bag manufacturing tailored to your exact product brief, brand label and packaging requirements.',
    'OEM / Private label · Custom brief', '/images/3.jpg', '["/images/3.jpg","/images/8.jpg","/images/7.jpg"]'::jsonb,
    'Sourced cotton & canvas varieties', 'Specified per approved sample', 'Made to your tech pack / brief',
    'Custom handle material & width', 'Specified per sample', 'Natural & custom dyed fabric sourcing',
    'Coordinated per artwork specification', 'Flat, bottom or full gusset', 'Custom pocket layout',
    'Optional zipper / button / drawstring', 'Confirm MOQ per style on enquiry', 'End-to-end sample approval & custom packing'
  )
on conflict (id) do nothing;
