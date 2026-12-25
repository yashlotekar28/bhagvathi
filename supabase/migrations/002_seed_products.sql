-- =============================================================================
-- BHAGVATHI — Seed Bilingual Categories & Farm-Fresh Essentials Catalog
-- =============================================================================

insert into public.categories (slug, name_en, name_hi, sort_order) values
  ('ghee-dairy', 'Ghee & Dairy', 'घी और डेयरी', 1),
  ('eggs', 'Farm Eggs', 'देसी अंडे', 2),
  ('haldi-spices', 'Haldi & Spices', 'हल्दी और मसाले', 3),
  ('oils-sweeteners', 'Oils & Honey', 'तेल और शहद', 4),
  ('pantry-essentials', 'Pantry Essentials', 'दैनिक सामग्री', 5)
on conflict (slug) do nothing;

-- Helper to insert product + variants cleanly
do $$
declare
  c_ghee uuid; c_eggs uuid; c_haldi uuid; c_oils uuid; c_pantry uuid;
  pid uuid;
begin
  select id into c_ghee from public.categories where slug = 'ghee-dairy';
  select id into c_eggs from public.categories where slug = 'eggs';
  select id into c_haldi from public.categories where slug = 'haldi-spices';
  select id into c_oils from public.categories where slug = 'oils-sweeteners';
  select id into c_pantry from public.categories where slug = 'pantry-essentials';

  -- 1. A2 Desi Cow Bilona Ghee
  insert into public.products (category_id, slug, name_en, name_hi, short_desc_en, short_desc_hi, description_en, description_hi, origin_en, origin_hi, image_url, is_featured, sort_order)
  values (c_ghee, 'a2-desi-cow-ghee', 'A2 Desi Cow Bilona Ghee', 'A2 देसी गाय बिलोना घी',
    'Hand-churned cultured ghee with rich aroma.', 'हाथ से बिलोकर बनाया गया शुद्ध सुगंधित घी।',
    'Slowly cultured from fresh A2 Gir cow milk curd, hand-churned in wooden bilona, and simmered gently for grainy texture and natural golden richness.',
    'ताज़े A2 गिर गाय के दूध की दही से लकड़ी की मथनी द्वारा बिलोकर धीमी आंच पर पकाया गया दानेदार और सुगंधित शुद्ध देसी घी।',
    'Satara Dairy Farm', 'सातारा डेयरी फार्म', '/images/product-ghee.svg', true, 1)
  on conflict (slug) do nothing returning id into pid;
  if pid is not null then
    insert into public.product_variants (product_id, label_en, label_hi, price, mrp, stock_qty, sort_order) values
      (pid, '250 ml Glass Jar', '250 मिली कांच जार', 480, 540, 60, 1),
      (pid, '500 ml Glass Jar', '500 मिली कांच जार', 920, 1050, 45, 2),
      (pid, '1 Litre Family Jar', '1 लीटर फैमिली जार', 1780, 1990, 25, 3);
  end if;

  -- 2. Farm-Fresh Country Eggs
  pid := null;
  insert into public.products (category_id, slug, name_en, name_hi, short_desc_en, short_desc_hi, description_en, description_hi, origin_en, origin_hi, image_url, is_featured, sort_order)
  values (c_eggs, 'farm-fresh-country-eggs', 'Farm-Fresh Country Eggs', 'ताज़ा देसी अंडे',
    'Free-range brown eggs packed with protein.', 'खुले फार्म के पौष्टिक भूरे देसी अंडे।',
    'Naturally raised free-range hens fed on clean grains and greens. Collected daily, gently cleaned, and delivered fresh in cushioned trays.',
    'प्राकृतिक अनाज और हरी घास खाने वाली मुक्त-पालन मुर्गियों के रोज़ाना ताज़ा इकट्ठा किए गए पौष्टिक देसी अंडे।',
    'Bhagvathi Poultry', 'भगवथी पोल्ट्री', '/images/product-eggs.svg', true, 2)
  on conflict (slug) do nothing returning id into pid;
  if pid is not null then
    insert into public.product_variants (product_id, label_en, label_hi, price, mrp, stock_qty, sort_order) values
      (pid, '6 Eggs Pack', '6 अंडे पैक', 90, 110, 120, 1),
      (pid, '12 Eggs Tray', '12 अंडे ट्रे', 170, 200, 90, 2),
      (pid, '30 Eggs Farm Tray', '30 अंडे फार्म ट्रे', 395, 450, 50, 3);
  end if;

  -- 3. Pure Lakadong Haldi Powder
  pid := null;
  insert into public.products (category_id, slug, name_en, name_hi, short_desc_en, short_desc_hi, description_en, description_hi, origin_en, origin_hi, image_url, is_featured, sort_order)
  values (c_haldi, 'pure-haldi-powder', 'Pure Farm Haldi Powder', 'शुद्ध देसी हल्दी पाउडर',
    'High-curcumin single-origin golden turmeric.', 'उच्च करक्यूमिन वाली शुद्ध सुनहरी हल्दी।',
    'Sun-dried whole turmeric rhizomes cold-ground in small batches to lock in natural essential oils, deep color, and earthy aroma. Zero added starch or color.',
    'धूप में सुखाई गई साबुत हल्दी की गांठों को छोटे बैच में ठंडी पिसाई से तैयार किया गया। कोई मिलावट या कृत्रिम रंग नहीं।',
    'Sangli & Meghalaya', 'सांगली और मेघालय', '/images/product-haldi.svg', true, 3)
  on conflict (slug) do nothing returning id into pid;
  if pid is not null then
    insert into public.product_variants (product_id, label_en, label_hi, price, mrp, stock_qty, sort_order) values
      (pid, '200 g Pouch', '200 ग्राम पैक', 135, 160, 100, 1),
      (pid, '500 g Jar', '500 ग्राम जार', 310, 360, 75, 2),
      (pid, '1 kg Value Pack', '1 किग्रा वैल्यू पैक', 580, 680, 40, 3);
  end if;

  -- 4. Wood-Pressed Mustard Oil
  pid := null;
  insert into public.products (category_id, slug, name_en, name_hi, short_desc_en, short_desc_hi, description_en, description_hi, origin_en, origin_hi, image_url, is_featured, sort_order)
  values (c_oils, 'cold-pressed-mustard-oil', 'Wood-Pressed Mustard Oil', 'लकड़ी घानी सरसों तेल',
    'Kachi ghani pungent mustard oil, unrefined.', 'कच्ची घानी शुद्ध और प्राकृतिक सरसों का तेल।',
    'Extracted slowly in traditional wooden kachi ghani without heat or chemicals, preserving rich aroma and natural antioxidants for everyday cooking.',
    'पारंपरिक लकड़ी की कच्ची घानी में बिना गर्मी के धीरे-धीरे निकाला गया शुद्ध और सुगंधित सरसों का तेल।',
    'Alwar Farms', 'अलवर फार्म', '/images/product-oil.svg', true, 4)
  on conflict (slug) do nothing returning id into pid;
  if pid is not null then
    insert into public.product_variants (product_id, label_en, label_hi, price, mrp, stock_qty, sort_order) values
      (pid, '500 ml Bottle', '500 मिली बोतल', 180, 210, 80, 1),
      (pid, '1 Litre Bottle', '1 लीटर बोतल', 340, 390, 65, 2),
      (pid, '2 Litre Can', '2 लीटर कैन', 660, 760, 30, 3);
  end if;

  -- 5. Raw Multiflora Forest Honey
  pid := null;
  insert into public.products (category_id, slug, name_en, name_hi, short_desc_en, short_desc_hi, description_en, description_hi, origin_en, origin_hi, image_url, is_featured, sort_order)
  values (c_oils, 'raw-forest-honey', 'Raw Forest Honey', 'शुद्ध कच्चा जंगली शहद',
    'Unheated, unfiltered nectar from forest hives.', 'बिना गर्म किया हुआ शुद्ध प्राकृतिक शहद।',
    'Single-strained raw honey ethically gathered from seasonal forest blooms. No added sugar syrup, no pasteurization — naturally rich in pollen and enzymes.',
    'मौसमी जंगली फूलों से प्राप्त बिना उबाला और बिना रिफाइंड किया गया शुद्ध कच्चा शहद। कोई चीनी या सिरप मिलावट नहीं।',
    'Sahyadri Hills', 'सह्याद्रि पहाड़ियाँ', '/images/product-honey.svg', true, 5)
  on conflict (slug) do nothing returning id into pid;
  if pid is not null then
    insert into public.product_variants (product_id, label_en, label_hi, price, mrp, stock_qty, sort_order) values
      (pid, '250 g Glass Jar', '250 ग्राम कांच जार', 240, 280, 70, 1),
      (pid, '500 g Glass Jar', '500 ग्राम कांच जार', 450, 520, 50, 2);
  end if;

  -- 6. Stone-Ground Desi Besan
  pid := null;
  insert into public.products (category_id, slug, name_en, name_hi, short_desc_en, short_desc_hi, description_en, description_hi, origin_en, origin_hi, image_url, is_featured, sort_order)
  values (c_pantry, 'stone-ground-desi-besan', 'Stone-Ground Chana Besan', 'चक्की पिसा देसी बेसन',
    'Freshly milled unpolished chana dal flour.', 'ताज़ा पिसा हुआ शुद्ध देसी चना बेसन।',
    'Slowly milled from whole sun-dried desi chana dal on cool stone chakkis for soft laddoos, crisp pakoras, and wholesome everyday meals.',
    'धूप में सुखाई गई देसी चना दाल से ठंडी चक्की पर पिसा गया शुद्ध बेसन — लड्डू, चीला और पकौड़ों के लिए उत्तम।',
    'Vidarbha Farms', 'विदर्भ फार्म', '/images/product-besan.svg', false, 6)
  on conflict (slug) do nothing returning id into pid;
  if pid is not null then
    insert into public.product_variants (product_id, label_en, label_hi, price, mrp, stock_qty, sort_order) values
      (pid, '500 g Pack', '500 ग्राम पैक', 95, 115, 110, 1),
      (pid, '1 kg Pack', '1 किग्रा पैक', 175, 210, 85, 2);
  end if;
end $$;
