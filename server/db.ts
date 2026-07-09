import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, Product, Category, Order, Review, Coupon } from '../src/types';

interface DatabaseSchema {
  users: User[];
  userPasswords: Record<string, string>; // userId -> hashed_password
  products: Product[];
  categories: Category[];
  orders: Order[];
  reviews: Review[];
  coupons: Coupon[];
}

const DB_PATH = path.join(process.cwd(), 'db.json');

export function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return seedDb();
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading DB, re-seeding...', error);
    return seedDb();
  }
}

export function writeDb(data: DatabaseSchema): void {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing to DB', error);
  }
}

export function seedDb(): DatabaseSchema {
  console.log('Seeding database with premium assets...');
  
  const adminId = 'u-admin-1';
  const customerId = 'u-cust-2';

  const defaultAddresses = [
    {
      id: 'addr-1',
      name: 'John Doe',
      street: '123 Infinite Loop, Cupertino',
      city: 'Cupertino',
      state: 'CA',
      postalCode: '95014',
      country: 'United States',
      phone: '+1 (555) 019-2834',
      isDefault: true,
    }
  ];

  const users: User[] = [
    {
      id: adminId,
      email: 'admin@novacart.com',
      name: 'Alexander Mercer',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: customerId,
      email: 'customer@novacart.com',
      name: 'Sarah Jenkins',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      addresses: defaultAddresses,
      createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
    }
  ];

  const userPasswords: Record<string, string> = {
    [adminId]: bcrypt.hashSync('admin123', 10),
    [customerId]: bcrypt.hashSync('customer123', 10),
  };

  const categories: Category[] = [
    {
      id: 'cat-electronics',
      name: 'Electronics',
      slug: 'electronics',
      description: 'Cutting-edge consumer electronics, devices, and accessories designed for modern workflows.',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
      icon: 'Laptop',
    },
    {
      id: 'cat-apparel',
      name: 'Apparel',
      slug: 'apparel',
      description: 'Elegant wardrobe essentials crafted with sustainable, ultra-comfortable materials.',
      image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
      icon: 'Shirt',
    },
    {
      id: 'cat-accessories',
      name: 'Accessories',
      slug: 'accessories',
      description: 'Premium functional accessories that blend style and luxury for your daily transit.',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
      icon: 'Watch',
    },
    {
      id: 'cat-office',
      name: 'Office & Living',
      slug: 'office-living',
      description: 'Minimalist workspace and home enhancements to focus your mind and aesthetic.',
      image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=600&q=80',
      icon: 'Briefcase',
    }
  ];

  const products: Product[] = [
    {
      id: 'prod-novabook',
      name: 'NovaBook Pro 16',
      description: 'The ultimate professional machine. Powered by the next-generation architecture, featuring a breathtaking 120Hz Mini-LED display, a monolithic aluminum chassis, and uncompromised silent performance.',
      price: 2499,
      originalPrice: 2699,
      discountPercentage: 7,
      category: 'Electronics',
      brand: 'Nova',
      rating: 4.9,
      reviewCount: 48,
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Space Gray', 'Silver', 'Matte Black'],
      sizes: ['512GB SSD', '1TB SSD', '2TB SSD'],
      specifications: {
        'Processor': 'Nova M3 Max 16-Core',
        'Memory': '32GB Unified RAM',
        'Display': '16.2" Liquid Retina XDR (3456 x 2234)',
        'Battery Life': 'Up to 22 hours',
        'Weight': '4.7 lbs (2.15 kg)'
      },
      stock: 12,
      featured: true,
      isNew: true,
      createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-novaphone',
      name: 'NovaPhone 15 Ultra',
      description: 'Crafted in grade 5 aerospace titanium with an ultra-slim contour. Powered by the A17 Bionic chip, featuring a revolutionary triple-lens 48MP camera setup with 10x optical zoom capabilities.',
      price: 1199,
      category: 'Electronics',
      brand: 'Nova',
      rating: 4.8,
      reviewCount: 124,
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Titanium Gray', 'Carbon Black', 'Aurora Blue'],
      sizes: ['256GB', '512GB'],
      specifications: {
        'Material': 'Grade 5 Titanium Alloy',
        'Camera': '48MP Main | 12MP Ultra-Wide | 12MP Telephoto',
        'Display': '6.7" Super OLED 120Hz',
        'Water Resistance': 'IP68 Certified'
      },
      stock: 25,
      featured: true,
      deal: true,
      createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-novabuds',
      name: 'NovaBuds Active Pro',
      description: 'Intelligent hybrid active noise cancellation blocks out the world. With high-fidelity audio, custom equalizer, Spatial Audio tracking, and sweatproof durability for any workout.',
      price: 199,
      originalPrice: 249,
      discountPercentage: 20,
      category: 'Electronics',
      brand: 'Nova Labs',
      rating: 4.7,
      reviewCount: 340,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Polar White', 'Obsidian Black'],
      specifications: {
        'Battery Life': 'Up to 36 hours (with case)',
        'Noise Cancelling': 'Up to 45dB hybrid ANC',
        'Connectivity': 'Bluetooth 5.3 Low Energy',
        'Water Resistance': 'IPX4 Splashproof'
      },
      stock: 40,
      deal: true,
      createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-novawatch',
      name: 'NovaWatch Series X',
      description: 'The pinnacle of health and athletic tracking. Features an always-on LTPO Retina display, built-in ECG, temperature sensors, advanced running metrics, and dual-frequency GPS.',
      price: 399,
      category: 'Electronics',
      brand: 'Nova',
      rating: 4.6,
      reviewCount: 89,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Midnight Aluminum', 'Starlight Aluminum', 'Graphite Stainless'],
      sizes: ['41mm', '45mm'],
      specifications: {
        'Display': 'Always-On Retina OLED, up to 2000 nits',
        'Sensors': 'ECG, Blood Oxygen, Heart Rate, Temperature',
        'Battery Life': 'Up to 36 hours (Normal Mode)',
        'Water Resistance': 'Swimproof up to 50m'
      },
      stock: 18,
      featured: true,
      createdAt: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-woolcoat',
      name: 'NovaClassic Wool Overcoat',
      description: 'An iconic silhouette tailored from premium Italian virgin wool and cashmere. Designed with clean structured shoulders, a minimal lapel, and a concealed front button closure for timeless refinement.',
      price: 450,
      originalPrice: 550,
      discountPercentage: 18,
      category: 'Apparel',
      brand: 'Nova Studio',
      rating: 4.9,
      reviewCount: 22,
      images: [
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Camel', 'Charcoal', 'Navy'],
      sizes: ['S', 'M', 'L', 'XL'],
      specifications: {
        'Composition': '85% Virgin Wool, 15% Cashmere',
        'Lining': '100% Breathable Bemberg Viscose',
        'Fit': 'Modern Tailored Fit',
        'Care': 'Dry Clean Only'
      },
      stock: 8,
      featured: true,
      isNew: true,
      createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-sneakers',
      name: 'NovaActive Knit Sneakers',
      description: 'Unbelievably lightweight running sneakers made with 100% recycled knit uppers. Feature a highly responsive, custom injection-molded foam sole that dampens impact while returning maximum energy.',
      price: 130,
      category: 'Apparel',
      brand: 'Nova Active',
      rating: 4.5,
      reviewCount: 156,
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Carbon Black', 'Lunar White', 'Slate Red'],
      sizes: ['8', '9', '10', '11'],
      specifications: {
        'Upper': 'NovaKnit Recycled Polyester',
        'Midsole': 'Proprietary Bio-Foam Tech',
        'Weight': '8.2 oz per shoe',
        'Offset': '8mm heel-to-toe drop'
      },
      stock: 50,
      deal: true,
      createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-backpack',
      name: 'Sleek Leather Backpack',
      description: 'A modern commuter backpack crafted in premium water-resistant full-grain leather. Designed with a dedicated suspended 16" laptop sleeve, a quick-access passport pocket, and a smart luggage strap.',
      price: 299,
      category: 'Accessories',
      brand: 'Nova Studio',
      rating: 4.8,
      reviewCount: 37,
      images: [
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Classic Black', 'Tan Leather'],
      specifications: {
        'Material': 'Full-grain pebble leather',
        'Capacity': '20 Liters',
        'Hardware': 'YKK Excella Custom Metal Zippers',
        'Laptop Pocket': 'Fits up to 16" MacBook Pro'
      },
      stock: 14,
      featured: true,
      createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-sunglasses',
      name: 'Titanium Aviator Sunglasses',
      description: 'Featherweight pure beta-titanium frames engineered for lifetime comfort. Featuring hand-polished cellulose acetate temples and state-of-the-art polarized Japanese nylon lenses with double AR-coating.',
      price: 180,
      category: 'Accessories',
      brand: 'Nova Studio',
      rating: 4.7,
      reviewCount: 19,
      images: [
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Gold / Green', 'Silver / Gray', 'Matte Black'],
      specifications: {
        'Frame': '100% Pure Beta-Titanium',
        'Lenses': 'Polarized HD Nylon',
        'UV Protection': '100% UVA/UVB protection',
        'Made In': 'Japan'
      },
      stock: 15,
      createdAt: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-wallet',
      name: 'Premium Minimalist Wallet',
      description: 'An elegant bifold reimagined for card-centric modern storage. Features custom laser-cut slots, quick-draw thumb slide mechanism, and integrated RFID block shields to secure your data.',
      price: 75,
      originalPrice: 95,
      discountPercentage: 21,
      category: 'Accessories',
      brand: 'Nova Labs',
      rating: 4.4,
      reviewCount: 92,
      images: [
        'https://images.unsplash.com/photo-1627124118123-24d39920009e?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Saffiano Black', 'Cognac Brown'],
      specifications: {
        'Material': 'Full-grain vegetable-tanned leather',
        'Capacity': 'Holds up to 10 cards + folded bills',
        'Thickness': 'Just 0.35 inches empty',
        'RFID Block': '13.56 MHz frequencies protected'
      },
      stock: 60,
      deal: true,
      createdAt: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-chair',
      name: 'Ergonomic Mesh Chair Pro',
      description: 'Dramatically reduce fatigue with self-weight sensing tilt and synchronized active tension. Featuring responsive 4D armrests, dynamic lumbar support, and highly breathable mesh upholstery.',
      price: 650,
      category: 'Office & Living',
      brand: 'Nova Work',
      rating: 4.8,
      reviewCount: 51,
      images: [
        'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Graphite Black', 'Mineral White'],
      specifications: {
        'Adjustability': 'Seat height, depth, 4D arms, tilt, lumbar',
        'Mesh': 'Breathable Elastomeric Mesh',
        'Base': 'Heavy-duty polished aluminum',
        'Warranty': '10-Year Limited Warranty'
      },
      stock: 6,
      featured: true,
      createdAt: new Date(Date.now() - 18 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'prod-lamp',
      name: 'Ambient Smart Table Lamp',
      description: 'An elegant minimalist light source crafted in hand-spun brass and sandblasted glass. Emits a warm, flicker-free light with adjustable color temperatures and smart app/voice control integration.',
      price: 120,
      originalPrice: 150,
      discountPercentage: 20,
      category: 'Office & Living',
      brand: 'Nova Home',
      rating: 4.6,
      reviewCount: 44,
      images: [
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
      ],
      colors: ['Brushed Brass', 'Satin Nickel'],
      specifications: {
        'Brightness': 'Up to 800 lumens (dimmable)',
        'Color Temp': '2000K to 5000K customizable',
        'Smart Tech': 'Apple HomeKit, Google Home, Alexa ready',
        'Material': 'Solid brass & Opal hand-blown glass'
      },
      stock: 22,
      deal: true,
      createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    }
  ];

  const reviews: Review[] = [
    {
      id: 'rev-1',
      productId: 'prod-novabook',
      userId: customerId,
      userName: 'Sarah Jenkins',
      rating: 5,
      comment: 'An absolute masterpiece. Speed is unmatched, compiles my huge monorepo in seconds. Screen is bright enough to work outside. Worth every dollar!',
      date: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'rev-2',
      productId: 'prod-novabook',
      userId: 'u-user-3',
      userName: 'Marcus Aurelius',
      rating: 5,
      comment: 'Superb craftsmanship. Quiet even under heavy render loads. The matte black finish is gorgeous and resistant to fingerprints.',
      date: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'rev-3',
      productId: 'prod-novaphone',
      userId: customerId,
      userName: 'Sarah Jenkins',
      rating: 5,
      comment: 'The camera zoom is stunning. I love the titanium feel—so light yet sturdy. Battery easily lasts 1.5 days of heavy use.',
      date: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    }
  ];

  const coupons: Coupon[] = [
    { code: 'NOVACART10', discountType: 'percentage', value: 10, expiryDate: '2027-12-31', active: true },
    { code: 'WELCOME20', discountType: 'fixed', value: 20, expiryDate: '2027-12-31', active: true },
    { code: 'SUPERDISH', discountType: 'percentage', value: 30, expiryDate: '2027-12-31', active: true }
  ];

  const orders: Order[] = [
    {
      id: 'ord-1001',
      userId: customerId,
      userName: 'Sarah Jenkins',
      userEmail: 'customer@novacart.com',
      items: [
        {
          productId: 'prod-novabuds',
          name: 'NovaBuds Active Pro',
          price: 199,
          quantity: 1,
          color: 'Obsidian Black',
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
        },
        {
          productId: 'prod-wallet',
          name: 'Premium Minimalist Wallet',
          price: 75,
          quantity: 2,
          color: 'Cognac Brown',
          image: 'https://images.unsplash.com/photo-1627124118123-24d39920009e?auto=format&fit=crop&w=800&q=80'
        }
      ],
      subtotal: 349,
      tax: 27.92,
      shippingFee: 0,
      discountAmount: 20,
      couponCode: 'WELCOME20',
      totalAmount: 356.92,
      shippingAddress: defaultAddresses[0],
      paymentMethod: 'Credit Card',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'ord-1002',
      userId: customerId,
      userName: 'Sarah Jenkins',
      userEmail: 'customer@novacart.com',
      items: [
        {
          productId: 'prod-woolcoat',
          name: 'NovaClassic Wool Overcoat',
          price: 450,
          quantity: 1,
          color: 'Camel',
          size: 'M',
          image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80'
        }
      ],
      subtotal: 450,
      tax: 36,
      shippingFee: 15,
      discountAmount: 0,
      totalAmount: 501,
      shippingAddress: defaultAddresses[0],
      paymentMethod: 'Apple Pay',
      paymentStatus: 'paid',
      orderStatus: 'shipped',
      createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    }
  ];

  const db: DatabaseSchema = {
    users,
    userPasswords,
    products,
    categories,
    orders,
    reviews,
    coupons
  };

  writeDb(db);
  return db;
}
