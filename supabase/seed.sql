-- ============================================================================
-- NovaCart — Seed Catalog Data (INR Pricing, Original Branding)
-- 4 Categories, 24 Products, Product Images, Product Variants, 4 Coupons
-- Idempotent (uses ON CONFLICT DO NOTHING / UPDATE safely)
-- ============================================================================

-- 1. CATEGORIES (4)
INSERT INTO public.categories (name, slug, description, image_url, icon, display_order)
VALUES
  (
    'Electronics',
    'electronics',
    'Performance laptops, smartphones, wireless audio, and smart wearables engineered for modern Indian workflows.',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
    'Laptop',
    1
  ),
  (
    'Apparel',
    'apparel',
    'Tailored outerwear, breathable linen essentials, and everyday knitwear crafted for comfort across seasons.',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80',
    'Shirt',
    2
  ),
  (
    'Accessories',
    'accessories',
    'Full-grain leather carry goods, polarized eyewear, travel organizers, and minimalist daily essentials.',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
    'Watch',
    3
  ),
  (
    'Office & Living',
    'office-living',
    'Ergonomic seating, task lighting, solid wood desk gear, and refined home-office enhancements.',
    'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=1000&q=80',
    'Briefcase',
    4
  )
ON CONFLICT (slug) DO UPDATE SET
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  display_order = EXCLUDED.display_order;

-- 2. PRODUCTS (24 — 6 per category)
WITH cats AS (
  SELECT id, slug FROM public.categories
),
product_seed (
  name, slug, sku, brand, category_slug, price, mrp, stock_quantity,
  short_description, description, specifications, warranty_info,
  featured, is_new, deal, primary_image, gallery_images, colors, sizes
) AS (
  VALUES
  -- === ELECTRONICS (6) ===
  (
    'NovaCore Arc 15 Creator Laptop',
    'novacore-arc-15-creator-laptop',
    'NC-EL-1001',
    'NovaCore',
    'electronics',
    114990, 129990, 14,
    '15.6-inch 2.8K OLED laptop with Vektor X7 processor and silent dual-vapor cooling.',
    'Engineered by NovaCore for demanding creators and developers, the Arc 15 pairs a CNC-machined anodized aluminium chassis with a colour-calibrated 120Hz OLED display, all-day battery life, and whisper-quiet thermal architecture.',
    '{"Processor":"Vektor X7 14-Core","Memory":"24GB LPDDR5X","Storage":"1TB NVMe PCIe 4.0 SSD","Display":"15.6-inch 2.8K OLED 120Hz","Battery":"Up to 16 hours","Weight":"1.68 kg"}'::jsonb,
    '1-Year On-Site Manufacturer Warranty across India (extendable to 3 years).',
    true, true, false,
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=80','https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Slate Silver','Graphite Black'],
    ARRAY['16GB / 512GB','24GB / 1TB','32GB / 2TB']
  ),
  (
    'NovaCore Terra 5G Smartphone',
    'novacore-terra-5g-smartphone',
    'NC-EL-1002',
    'NovaCore',
    'electronics',
    64999, 72999, 28,
    'Titanium-frame 5G flagship with 50MP triple camera and 6.7-inch LTPO AMOLED.',
    'Built around a matte-finish titanium frame and Gorilla-grade ceramic glass, the NovaCore Terra 5G brings optical telephoto clarity, dual-SIM 5G support for Indian bands, and 80W fast charging in a slim 7.9mm silhouette.',
    '{"Processor":"Kiran S9 Octa-Core","Camera":"50MP Main + 12MP Ultra-Wide + 48MP Telephoto","Display":"6.7-inch LTPO AMOLED 120Hz","Battery":"5100 mAh, 80W WarpCharge","Protection":"IP68 Dust & Water Resistant","Connectivity":"Dual 5G, Wi-Fi 7, NFC"}'::jsonb,
    '1-Year Standard Hardware Warranty & 6-Month Screen Care.',
    true, true, true,
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Titanium Grey','Obsidian Black','Glacier Blue'],
    ARRAY['128GB','256GB','512GB']
  ),
  (
    'Kala Studio H1 ANC Headphones',
    'kala-studio-h1-anc-headphones',
    'NC-EL-1003',
    'Kala Audio',
    'electronics',
    18999, 24999, 32,
    'Over-ear hybrid active noise-cancelling headphones with 42-hour battery.',
    'Custom 45mm bio-cellulose drivers tuned for crisp studio detail, paired with 45dB adaptive noise cancellation, multipoint Bluetooth 5.4, and plush memory-foam ear cushions for long flights and focused workdays.',
    '{"Drivers":"45mm Bio-Cellulose Dynamic","ANC":"Adaptive Hybrid up to 45dB","Battery":"Up to 42 hours (ANC on)","Charging":"USB-C (10 min = 5 hours)","Connectivity":"Bluetooth 5.4, 3.5mm Aux","Weight":"268 g"}'::jsonb,
    '1-Year Replacement Warranty against manufacturing defects.',
    true, true, true,
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Acoustic Black','Sand Silver','Deep Navy'],
    ARRAY['One Size']
  ),
  (
    'NovaCore Pulse Watch 4',
    'novacore-pulse-watch-4',
    'NC-EL-1004',
    'NovaCore',
    'electronics',
    21999, 26999, 20,
    'Always-on AMOLED smartwatch with dual-band GPS, SpO2, and 5-day battery.',
    'Track workouts, sleep recovery, heart-rate variability, and outdoor runs with precision dual-band GPS housed inside a lightweight sapphire-crystal aluminium case rated 5 ATM swimproof.',
    '{"Display":"1.43-inch Sapphire AMOLED","Sensors":"HR, SpO2, Skin Temp, Accelerometer","GPS":"Dual-Band L1+L5","Battery":"Up to 5 days typical use","Water Resistance":"5 ATM (50m)"}'::jsonb,
    '1-Year Manufacturer Warranty.',
    true, false, false,
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Midnight Black','Champagne Silver'],
    ARRAY['42mm','46mm']
  ),
  (
    'Kala Pods Air Pro Earbuds',
    'kala-pods-air-pro-earbuds',
    'NC-EL-1005',
    'Kala Audio',
    'electronics',
    7499, 9999, 55,
    'True wireless earbuds with low-latency mode, ANC, and wireless charging case.',
    'Pocket-friendly acoustics with balanced bass, 6-mic ENC call clarity tuned for busy city streets, IPX5 sweat protection, and up to 34 hours combined playback with the matte pebble case.',
    '{"Drivers":"11mm Titanium-Coated","Battery":"34 hours with charging case","Noise Cancellation":"Up to 38dB ANC","Water Resistance":"IPX5","Latency":"48ms Low-Latency Mode"}'::jsonb,
    '1-Year Brand Warranty.',
    false, true, true,
    'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Matte White','Carbon Black'],
    ARRAY['One Size']
  ),
  (
    'NovaCore Takt 75 Mechanical Keyboard',
    'novacore-takt-75-mechanical-keyboard',
    'NC-EL-1006',
    'NovaCore',
    'electronics',
    9499, 11999, 19,
    'Gasket-mounted 75% wireless mechanical keyboard with hot-swappable switches.',
    'Designed for effortless typing across Windows, macOS, and Linux, featuring a CNC aluminium rotary knob, tri-mode connectivity (2.4GHz / BT 5.3 / USB-C), PBT double-shot keycaps, and factory-lubed tactile switches.',
    '{"Layout":"75% Compact (82 Keys)","Mount":"Gasket-Mounted with Silicone Dampening","Switches":"Hot-Swappable Tactile Brown","Keycaps":"PBT Double-Shot","Connectivity":"USB-C, 2.4GHz, Bluetooth 5.3","Battery":"4000 mAh"}'::jsonb,
    '1-Year Replacement Warranty.',
    false, true, false,
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Charcoal Grey','Off-White Retro'],
    ARRAY['Tactile Brown','Linear Red']
  ),

  -- === APPAREL (6) ===
  (
    'Aurelia Merino-Wool Tailored Overcoat',
    'aurelia-merino-wool-tailored-overcoat',
    'NC-AP-2001',
    'Aurelia Weave',
    'apparel',
    14999, 19999, 11,
    'Double-faced merino wool blend overcoat with structured shoulders and hidden placket.',
    'Cut in a clean, versatile silhouette from responsibly sourced merino wool and brushed cashmere blend. Breathable viscose lining drapes effortlessly over knitwear or formal tailoring during crisp evenings.',
    '{"Fabric":"80% Merino Wool, 15% Cashmere, 5% Polyamide","Lining":"100% Bemberg Viscose","Fit":"Modern Tailored","Care":"Dry Clean Only"}'::jsonb,
    '7-Day Easy Size Exchange & Quality Guarantee.',
    true, false, true,
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Camel','Charcoal','Midnight Navy'],
    ARRAY['S','M','L','XL']
  ),
  (
    'Vastra CloudKnit Running Sneakers',
    'vastra-cloudknit-running-sneakers',
    'NC-AP-2002',
    'Vastra Studio',
    'apparel',
    5499, 6999, 44,
    'Ultra-light recycled knit sneakers with dual-density responsive foam midsole.',
    'Built for daily city miles and travel days, these breathable engineered-knit runners pair a sock-like collar with a high-rebound EVA midsole and grippy rubber outsole.',
    '{"Upper":"Recycled Breathable Mesh Knit","Midsole":"Dual-Density Bio-EVA","Weight":"235 g per shoe","Drop":"8 mm"}'::jsonb,
    '3-Month Sole & Stitching Warranty.',
    false, true, true,
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Crimson Red','Carbon Black','Chalk White'],
    ARRAY['UK 7','UK 8','UK 9','UK 10','UK 11']
  ),
  (
    'Vastra Pure Linen Mandarin Shirt',
    'vastra-pure-linen-mandarin-shirt',
    'NC-AP-2003',
    'Vastra Studio',
    'apparel',
    2799, 3499, 38,
    'Pre-washed 100% European flax linen shirt crafted for humid Indian summers.',
    'Airy, garment-washed flax linen that softens with every wear. Finished with mother-of-pearl buttons, a clean mandarin collar, and relaxed curved hems ideal for smart-casual dressing.',
    '{"Fabric":"100% European Flax Linen (145 GSM)","Collar":"Mandarin / Band","Fit":"Relaxed Regular","Care":"Cold Machine Wash"}'::jsonb,
    '7-Day Easy Returns & Exchange.',
    false, true, false,
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Ivory White','Sage Olive','Slate Blue'],
    ARRAY['S','M','L','XL','XXL']
  ),
  (
    'Aurelia Heavyweight Loopback Hoodie',
    'aurelia-heavyweight-loopback-hoodie',
    'NC-AP-2004',
    'Aurelia Weave',
    'apparel',
    3699, 4499, 29,
    '420 GSM combed organic cotton French terry hoodie with dropped shoulders.',
    'Minimalist everyday layering piece knitted from dense organic loopback cotton with double-lined hood, brushed tonal seams, and zero exterior logos.',
    '{"Fabric":"100% Organic Cotton (420 GSM)","Fit":"Boxy Relaxed","Construction":"Flatlock Reinforced Seams","Care":"Machine Wash Inside Out"}'::jsonb,
    '7-Day Easy Returns & Exchange.',
    false, true, false,
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Jet Black','Heather Grey','Espresso'],
    ARRAY['S','M','L','XL']
  ),
  (
    'Vastra Stretch Twill Chinos',
    'vastra-stretch-twill-chinos',
    'NC-AP-2005',
    'Vastra Studio',
    'apparel',
    2999, 3999, 33,
    'Tapered smart-casual chinos in brushed cotton-elastane twill.',
    'Engineered with subtle four-way stretch, a breathable pocket lining, and crease-resistant finish so you stay crisp from morning commute to dinner.',
    '{"Fabric":"97% Combed Cotton, 3% Elastane","Fit":"Slim Tapered","Rise":"Mid-Rise","Care":"Gentle Machine Wash"}'::jsonb,
    '7-Day Easy Exchange.',
    false, false, false,
    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Sand Khaki','Dark Navy','Stone Grey'],
    ARRAY['30','32','34','36']
  ),
  (
    'Aurelia Supima Essential Crew Tee Pack',
    'aurelia-supima-essential-crew-tee',
    'NC-AP-2006',
    'Aurelia Weave',
    'apparel',
    1899, 2499, 60,
    'Pack of 2 extra-long-staple combed cotton crew-neck t-shirts (190 GSM).',
    'Silky-smooth drape that resists pilling and collar warping across repeated washes. Tailored cleanly through the chest and arms for solo wear or layering.',
    '{"Fabric":"100% Extra-Long Staple Cotton (190 GSM)","Pack Size":"2 T-Shirts","Neckline":"Ribbed Crew Neck","Fit":"Regular Tailored"}'::jsonb,
    '7-Day Quality Guarantee.',
    false, false, true,
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Black & White','Olive & Navy'],
    ARRAY['S','M','L','XL']
  ),

  -- === ACCESSORIES (6) ===
  (
    'Chrmata Full-Grain Commuter Backpack',
    'chrmata-full-grain-commuter-backpack',
    'NC-AC-3001',
    'Chrmata Leather',
    'accessories',
    11999, 14999, 16,
    'Water-resistant 20L full-grain leather backpack with suspended 16-inch laptop sleeve.',
    'Hand-finished in pebbled full-grain leather with YKK metal zippers, breathable back padding, quick-access passport pocket, and a pass-through trolley sleeve for seamless airport transit.',
    '{"Material":"Full-Grain Vegetable-Tanned Leather","Capacity":"20 Litres","Laptop Compartment":"Fits up to 16-inch laptop","Zippers":"YKK Metal","Dimensions":"44 × 30 × 15 cm"}'::jsonb,
    '2-Year Craftsmanship Warranty.',
    true, true, false,
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Obsidian Black','Cognac Tan'],
    ARRAY['20L Standard']
  ),
  (
    'Chrmata Minimalist Bifold RFID Wallet',
    'chrmata-minimalist-bifold-rfid-wallet',
    'NC-AC-3002',
    'Chrmata Leather',
    'accessories',
    2199, 2999, 68,
    'Slim vegetable-tanned leather bifold with RFID shield and 8 quick-draw card slots.',
    'Designed to banish bulky pockets while holding Indian currency notes flat, 8–10 cards, and a discreet coin/receipt divider. Develops a rich patina over years of daily use.',
    '{"Material":"Full-Grain Leather","Capacity":"8–10 Cards + Full Cash Compartment","Protection":"RFID Blocking Layer","Thickness":"9 mm empty"}'::jsonb,
    '1-Year Stitching & Hardware Warranty.',
    false, true, true,
    'https://images.unsplash.com/photo-1627124118123-24d39920009e?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Saffiano Black','Chestnut Brown','Tan'],
    ARRAY['One Size']
  ),
  (
    'Loom & Co Beta-Titanium Polarized Aviators',
    'loom-beta-titanium-polarized-aviators',
    'NC-AC-3003',
    'Loom & Co',
    'accessories',
    6499, 8499, 22,
    'Featherweight titanium aviator sunglasses with UV400 polarized lenses.',
    'Weighing just 16 grams, these precision-hinged frames feature anti-reflective polarized lenses that cut highway glare while maintaining crisp true-colour vision.',
    '{"Frame":"Beta-Titanium Alloy","Lenses":"Polarized UV400 with AR Coating","Weight":"16 g","Includes":"Hard Leatherette Case & Microfibre Cloth"}'::jsonb,
    '1-Year Frame & Hinge Warranty.',
    false, false, false,
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Gold / Forest Green','Silver / Smoke Grey','Matte Black'],
    ARRAY['Medium (55mm)']
  ),
  (
    'Loom & Co Weekender Canvas Duffle',
    'loom-weekender-canvas-duffle',
    'NC-AC-3004',
    'Loom & Co',
    'accessories',
    4999, 6499, 25,
    '40L waxed cotton canvas travel duffle with leather trims and shoe compartment.',
    'Cabin-approved size built for three-day getaways and gym runs. Features a ventilated side shoe pocket, water-resistant waxed weave, and detachable padded shoulder strap.',
    '{"Material":"18 oz Waxed Cotton Canvas & Leather Trim","Capacity":"40 Litres","Compartments":"Main + Ventilated Shoe Pocket + Zippered Internal","Dimensions":"52 × 28 × 26 cm"}'::jsonb,
    '1-Year Warranty.',
    false, true, false,
    'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Olive Drab','Charcoal Grey'],
    ARRAY['40L']
  ),
  (
    'Chrmata Chronograph Minimal Wristwatch',
    'chrmata-chronograph-minimal-wristwatch',
    'NC-AC-3005',
    'Chrmata Leather',
    'accessories',
    8999, 11499, 18,
    'Brushed stainless steel dress watch with sapphire glass and quick-release strap.',
    'Clean sunray dial powered by a reliable Japanese quartz movement inside a 316L steel case rated 5 ATM water-resistant, paired with a supple Italian-tanned leather strap.',
    '{"Case":"316L Stainless Steel (40mm)","Glass":"Scratch-Resistant Sapphire","Movement":"Japanese Quartz Chronograph","Water Resistance":"5 ATM"}'::jsonb,
    '2-Year Movement Warranty.',
    false, false, false,
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Black Dial / Black Strap','Silver Dial / Tan Strap'],
    ARRAY['40mm']
  ),
  (
    'NovaCore Nomad Tech Organizer Pouch',
    'novacore-nomad-tech-organizer-pouch',
    'NC-AC-3006',
    'NovaCore',
    'accessories',
    1799, 2299, 75,
    'Clamshell water-resistant pouch for chargers, SSDs, cables, and power banks.',
    'Keeps your laptop brick, braided cables, earphones, and SD cards neatly visible with elastic loops, magnetic slip pockets, and a wipe-clean ballistic nylon shell.',
    '{"Material":"840D Recycled Ballistic Nylon","Opening":"180° Clamshell","Dimensions":"22 × 13 × 6 cm","Weight":"180 g"}'::jsonb,
    '1-Year Warranty.',
    false, true, false,
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Stealth Black','Slate Grey'],
    ARRAY['One Size']
  ),

  -- === OFFICE & LIVING (6) ===
  (
    'Sthiti Active Lumbar Ergonomic Chair',
    'sthiti-active-lumbar-ergonomic-chair',
    'NC-OL-4001',
    'Sthiti Living',
    'office-living',
    26999, 34999, 9,
    'High-tension breathable mesh office chair with self-adjusting lumbar and 4D arms.',
    'Engineered for 10+ hour desk days in warm climates, combining elastic Korean mesh, synchronous recline tension, adjustable seat depth, and a cast aluminium five-star base.',
    '{"Mesh":"Breathable High-Tension Elastomeric","Adjustments":"Height, Depth, 4D Armrests, Recline Tilt, Headrest","Max Load":"135 kg","Base":"Die-Cast Polished Aluminium"}'::jsonb,
    '5-Year Limited Structural Warranty.',
    true, false, true,
    'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Graphite Black','Mineral Grey'],
    ARRAY['Standard']
  ),
  (
    'Disha Halo Ambient Desk Lamp',
    'disha-halo-ambient-desk-lamp',
    'NC-OL-4002',
    'Disha Workspace',
    'office-living',
    5499, 6999, 26,
    'Minimalist spun-brass and opal-glass desk lamp with stepless warm-to-cool dimming.',
    'Eliminates eye strain during late-night sessions with flicker-free CRI 95+ LED illumination ranging from 2700K amber warmth to crisp 5000K daylight focus.',
    '{"Brightness":"Up to 800 Lumens (Stepless Dimming)","Colour Temp":"2700K – 5000K","CRI":"95+ High Fidelity","Material":"Brushed Brass & Opal Glass","Power":"USB-C / AC Adapter Included"}'::jsonb,
    '1-Year Warranty.',
    false, true, true,
    'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Brushed Brass','Matte Black'],
    ARRAY['One Size']
  ),
  (
    'Disha Walnut Monitor Desk Shelf',
    'disha-walnut-monitor-desk-shelf',
    'NC-OL-4003',
    'Disha Workspace',
    'office-living',
    7499, 8999, 17,
    'Solid walnut-veneer monitor riser with cork-lined aluminium legs and storage bay.',
    'Raises dual monitors or laptops to ergonomic eye level while tucking your keyboard, notebooks, and audio interface cleanly underneath to declutter your setup.',
    '{"Dimensions":"105 × 23 × 11 cm","Material":"Solid Walnut Top & Powder-Coated Aluminium","Load Capacity":"25 kg","Feet":"Anti-Slip Natural Cork"}'::jsonb,
    '2-Year Craftsmanship Warranty.',
    false, true, false,
    'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80'],
    ARRAY['American Walnut','Matte Oak'],
    ARRAY['105 cm Standard']
  ),
  (
    'Sthiti Dual-Motor Standing Desk Frame',
    'sthiti-dual-motor-standing-desk-frame',
    'NC-OL-4004',
    'Sthiti Living',
    'office-living',
    28999, 36999, 7,
    'Quiet dual-motor height-adjustable desk frame with 4 memory presets.',
    'Switch smoothly between sitting and standing (62–127 cm) at under 45 dB. Built in reinforced cold-rolled steel supporting tabletops up to 180 cm and 120 kg load.',
    '{"Height Range":"62 – 127 cm","Motors":"Dual Quiet Brushless (<45 dB)","Load Capacity":"120 kg","Controller":"4 Memory Presets + Anti-Collision Sensor"}'::jsonb,
    '5-Year Motor & Frame Warranty.',
    false, false, false,
    'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Matte Black','Arctic White'],
    ARRAY['Frame Only (Fits 120–180cm)']
  ),
  (
    'Disha Merino Wool Felt Desk Mat',
    'disha-merino-wool-felt-desk-mat',
    'NC-OL-4005',
    'Disha Workspace',
    'office-living',
    2499, 3199, 42,
    'Large 90 × 40 cm acoustic merino-felt desk pad with natural cork grip base.',
    'Softens wrist fatigue, dampens keyboard acoustics, and visually anchors your workspace. Naturally anti-static and spill-resistant.',
    '{"Dimensions":"90 × 40 × 0.4 cm","Top Surface":"Compressed Merino Wool Felt","Base":"Natural Non-Slip Cork"}'::jsonb,
    '6-Month Warranty.',
    false, true, false,
    'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Anthracite Grey','Warm Stone'],
    ARRAY['Large (90×40 cm)']
  ),
  (
    'Sthiti Double-Wall Insulated Desk Tumbler',
    'sthiti-double-wall-insulated-desk-tumbler',
    'NC-OL-4006',
    'Sthiti Living',
    'office-living',
    1499, 1999, 80,
    '500 ml ceramic-lined stainless steel mug keeping coffee hot for 6 hours.',
    'Inner ceramic glaze preserves pure coffee or masala chai flavour with zero metallic aftertaste, complete with a leak-proof magnetic slide lid and powder-coated grip.',
    '{"Capacity":"500 ml","Insulation":"Vacuum Double-Wall (6h Hot / 12h Cold)","Interior":"BPA-Free Ceramic Coating","Material":"304 Food-Grade Stainless Steel"}'::jsonb,
    '1-Year Insulation Warranty.',
    false, true, false,
    'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
    ARRAY['https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=900&q=80'],
    ARRAY['Matte Black','Sand Beige','Forest Green'],
    ARRAY['500 ml']
  )
)
INSERT INTO public.products (
  name, slug, sku, brand, category_id, price, mrp, stock_quantity,
  short_description, description, specifications, warranty_info,
  featured, is_new, deal, rating, review_count
)
SELECT
  ps.name, ps.slug, ps.sku, ps.brand, c.id, ps.price, ps.mrp, ps.stock_quantity,
  ps.short_description, ps.description, ps.specifications, ps.warranty_info,
  ps.featured, ps.is_new, ps.deal, 4.7, 0
FROM product_seed ps
JOIN cats c ON c.slug = ps.category_slug
ON CONFLICT (slug) DO UPDATE SET
  price = EXCLUDED.price,
  mrp = EXCLUDED.mrp,
  stock_quantity = EXCLUDED.stock_quantity,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  specifications = EXCLUDED.specifications,
  warranty_info = EXCLUDED.warranty_info,
  featured = EXCLUDED.featured,
  is_new = EXCLUDED.is_new,
  deal = EXCLUDED.deal;

-- 3. PRODUCT IMAGES (primary + gallery)
INSERT INTO public.product_images (product_id, image_url, alt_text, sort_order, is_primary)
SELECT p.id, v.img, p.name, v.ord, (v.ord = 0)
FROM public.products p
JOIN (
  VALUES
    ('novacore-arc-15-creator-laptop', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80', 0),
    ('novacore-arc-15-creator-laptop', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=80', 1),
    ('novacore-arc-15-creator-laptop', 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=900&q=80', 2),
    ('novacore-terra-5g-smartphone', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80', 0),
    ('novacore-terra-5g-smartphone', 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80', 1),
    ('kala-studio-h1-anc-headphones', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', 0),
    ('kala-studio-h1-anc-headphones', 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80', 1),
    ('novacore-pulse-watch-4', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80', 0),
    ('novacore-pulse-watch-4', 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=900&q=80', 1),
    ('kala-pods-air-pro-earbuds', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80', 0),
    ('kala-pods-air-pro-earbuds', 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80', 1),
    ('novacore-takt-75-mechanical-keyboard', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80', 0),
    ('novacore-takt-75-mechanical-keyboard', 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80', 1),
    ('aurelia-merino-wool-tailored-overcoat', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80', 0),
    ('aurelia-merino-wool-tailored-overcoat', 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=80', 1),
    ('vastra-cloudknit-running-sneakers', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', 0),
    ('vastra-cloudknit-running-sneakers', 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=80', 1),
    ('vastra-pure-linen-mandarin-shirt', 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80', 0),
    ('vastra-pure-linen-mandarin-shirt', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80', 1),
    ('aurelia-heavyweight-loopback-hoodie', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80', 0),
    ('aurelia-heavyweight-loopback-hoodie', 'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=900&q=80', 1),
    ('vastra-stretch-twill-chinos', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80', 0),
    ('vastra-stretch-twill-chinos', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80', 1),
    ('aurelia-supima-essential-crew-tee', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80', 0),
    ('aurelia-supima-essential-crew-tee', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80', 1),
    ('chrmata-full-grain-commuter-backpack', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80', 0),
    ('chrmata-full-grain-commuter-backpack', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80', 1),
    ('chrmata-minimalist-bifold-rfid-wallet', 'https://images.unsplash.com/photo-1627124118123-24d39920009e?auto=format&fit=crop&w=900&q=80', 0),
    ('chrmata-minimalist-bifold-rfid-wallet', 'https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=900&q=80', 1),
    ('loom-beta-titanium-polarized-aviators', 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80', 0),
    ('loom-beta-titanium-polarized-aviators', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80', 1),
    ('loom-weekender-canvas-duffle', 'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=900&q=80', 0),
    ('chrmata-chronograph-minimal-wristwatch', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80', 0),
    ('chrmata-chronograph-minimal-wristwatch', 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=900&q=80', 1),
    ('novacore-nomad-tech-organizer-pouch', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80', 0),
    ('sthiti-active-lumbar-ergonomic-chair', 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=900&q=80', 0),
    ('sthiti-active-lumbar-ergonomic-chair', 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80', 1),
    ('disha-halo-ambient-desk-lamp', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80', 0),
    ('disha-halo-ambient-desk-lamp', 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80', 1),
    ('disha-walnut-monitor-desk-shelf', 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80', 0),
    ('sthiti-dual-motor-standing-desk-frame', 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80', 0),
    ('disha-merino-wool-felt-desk-mat', 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80', 0),
    ('sthiti-double-wall-insulated-desk-tumbler', 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80', 0)
) AS v(slug, img, ord) ON p.slug = v.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id AND pi.image_url = v.img
);

-- 4. SAMPLE PRODUCT VARIANTS (for color/size options)
INSERT INTO public.product_variants (product_id, sku, color, size, stock_quantity)
SELECT p.id, p.sku || '-' || v.suffix, v.color, v.size, v.qty
FROM public.products p
JOIN (
  VALUES
    ('novacore-arc-15-creator-laptop', 'SLV-16', 'Slate Silver', '16GB / 512GB', 5),
    ('novacore-arc-15-creator-laptop', 'GRP-24', 'Graphite Black', '24GB / 1TB', 6),
    ('novacore-arc-15-creator-laptop', 'GRP-32', 'Graphite Black', '32GB / 2TB', 3),
    ('novacore-terra-5g-smartphone', 'TIT-128', 'Titanium Grey', '128GB', 10),
    ('novacore-terra-5g-smartphone', 'OBS-256', 'Obsidian Black', '256GB', 10),
    ('novacore-terra-5g-smartphone', 'GLC-512', 'Glacier Blue', '512GB', 8),
    ('kala-studio-h1-anc-headphones', 'BLK', 'Acoustic Black', 'One Size', 14),
    ('kala-studio-h1-anc-headphones', 'SLV', 'Sand Silver', 'One Size', 10),
    ('kala-studio-h1-anc-headphones', 'NVY', 'Deep Navy', 'One Size', 8),
    ('novacore-pulse-watch-4', 'BLK-42', 'Midnight Black', '42mm', 10),
    ('novacore-pulse-watch-4', 'SLV-46', 'Champagne Silver', '46mm', 10),
    ('aurelia-merino-wool-tailored-overcoat', 'CML-M', 'Camel', 'M', 3),
    ('aurelia-merino-wool-tailored-overcoat', 'CML-L', 'Camel', 'L', 3),
    ('aurelia-merino-wool-tailored-overcoat', 'CHR-M', 'Charcoal', 'M', 3),
    ('aurelia-merino-wool-tailored-overcoat', 'NVY-L', 'Midnight Navy', 'L', 2),
    ('vastra-cloudknit-running-sneakers', 'RED-8', 'Crimson Red', 'UK 8', 12),
    ('vastra-cloudknit-running-sneakers', 'BLK-9', 'Carbon Black', 'UK 9', 16),
    ('vastra-cloudknit-running-sneakers', 'WHT-10', 'Chalk White', 'UK 10', 16),
    ('vastra-pure-linen-mandarin-shirt', 'IVR-M', 'Ivory White', 'M', 10),
    ('vastra-pure-linen-mandarin-shirt', 'IVR-L', 'Ivory White', 'L', 10),
    ('vastra-pure-linen-mandarin-shirt', 'SGE-M', 'Sage Olive', 'M', 9),
    ('vastra-pure-linen-mandarin-shirt', 'SLT-L', 'Slate Blue', 'L', 9),
    ('chrmata-full-grain-commuter-backpack', 'BLK', 'Obsidian Black', '20L Standard', 9),
    ('chrmata-full-grain-commuter-backpack', 'TAN', 'Cognac Tan', '20L Standard', 7),
    ('chrmata-minimalist-bifold-rfid-wallet', 'BLK', 'Saffiano Black', 'One Size', 28),
    ('chrmata-minimalist-bifold-rfid-wallet', 'BRN', 'Chestnut Brown', 'One Size', 22),
    ('chrmata-minimalist-bifold-rfid-wallet', 'TAN', 'Tan', 'One Size', 18),
    ('sthiti-active-lumbar-ergonomic-chair', 'GRP', 'Graphite Black', 'Standard', 5),
    ('sthiti-active-lumbar-ergonomic-chair', 'MIN', 'Mineral Grey', 'Standard', 4),
    ('disha-halo-ambient-desk-lamp', 'BRS', 'Brushed Brass', 'One Size', 14),
    ('disha-halo-ambient-desk-lamp', 'BLK', 'Matte Black', 'One Size', 12)
) AS v(slug, suffix, color, size, qty) ON p.slug = v.slug
ON CONFLICT (sku) DO NOTHING;

-- 5. COUPONS (4 realistic INR promotions)
INSERT INTO public.coupons (code, description, discount_type, value, min_order_amount, max_discount_amount, expires_at, is_active)
VALUES
  ('NOVACART10', '10% off on orders above ₹1,999 (up to ₹2,000)', 'percentage', 10, 1999, 2000, now() + interval '365 days', true),
  ('WELCOME500', 'Flat ₹500 off on your first order above ₹2,499', 'fixed', 500, 2499, NULL, now() + interval '365 days', true),
  ('FESTIVE15', '15% off on orders above ₹4,999 (up to ₹3,500)', 'percentage', 15, 4999, 3500, now() + interval '180 days', true),
  ('OFFICE1000', 'Flat ₹1,000 off on workspace upgrades above ₹9,999', 'fixed', 1000, 9999, NULL, now() + interval '365 days', true)
ON CONFLICT (code) DO UPDATE SET
  description = EXCLUDED.description,
  value = EXCLUDED.value,
  min_order_amount = EXCLUDED.min_order_amount,
  max_discount_amount = EXCLUDED.max_discount_amount,
  is_active = EXCLUDED.is_active;
