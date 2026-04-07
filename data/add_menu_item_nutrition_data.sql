-- Adds structured nutrition fields to menu items so labels can be rendered in-app.
-- Run this in the Supabase SQL editor.

alter table public.menu_items
add column if not exists nutrition_data jsonb;

comment on column public.menu_items.nutrition_data is
'Structured nutrition facts used by the in-app Nutrition Facts card.';

-- Optional: backfill one item as an example (replace name if needed).
update public.menu_items
set nutrition_data = jsonb_build_object(
  'serving_size', '1 cookie (100 g)',
  'servings_per_recipe', 10,
  'calories', 578,
  'total_fat', '30.7 g',
  'saturated_fat', '12.5 g',
  'trans_fat', '0.4 g',
  'cholesterol', '48 mg',
  'sodium', '350 mg',
  'total_carbohydrates', '70.3 g',
  'dietary_fiber', '3.6 g',
  'total_sugars', '42 g',
  'added_sugars', '40 g'
)
where lower(name) = lower('Cookies & Cream Smore')
  and nutrition_data is null;

-- Optional: basic shape validation for future writes.
alter table public.menu_items
drop constraint if exists menu_items_nutrition_data_must_be_object;

alter table public.menu_items
add constraint menu_items_nutrition_data_must_be_object
check (
  nutrition_data is null
  or jsonb_typeof(nutrition_data) = 'object'
);
