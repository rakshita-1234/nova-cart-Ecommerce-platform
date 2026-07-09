import { motion } from 'motion/react';
import { Laptop, Shirt, Watch, Briefcase } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

const CATEGORY_TILES = [
  {
    id: 'cat-electronics',
    name: "Electronics",
    slug: 'electronics',
    icon: Laptop,
    description: "NovaBooks, phones, high-fidelity audio & watch series",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    cols: "md:col-span-2",
  },
  {
    id: 'cat-apparel',
    name: "Apparel",
    slug: 'apparel',
    icon: Shirt,
    description: "Double-brushed cashmere & raw wool overcoats",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80",
    cols: "md:col-span-1",
  },
  {
    id: 'cat-accessories',
    name: "Accessories",
    slug: 'accessories',
    icon: Watch,
    description: "Vegetable tanned leather wallets, backpacks & aviators",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
    cols: "md:col-span-1",
  },
  {
    id: 'cat-office-living',
    name: "Office & Living",
    slug: 'office-living',
    icon: Briefcase,
    description: "Active lumbar support chairs & sandblasted lamps",
    image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=600&q=80",
    cols: "md:col-span-2",
  }
];

export default function CategorySection() {
  const { navigateTo } = useNavigation();

  return (
    <section className="py-16 bg-neutral-50 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
        
        {/* SECTION HEADER */}
        <div className="space-y-3 max-w-xl mx-auto text-center">
          <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
            Curated Collections
          </span>
          <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
            Shop by Category
          </h2>
          <p className="text-sm text-neutral-500 font-light leading-relaxed">
            Meticulously engineered products sorted into pure architectural segments. Discover your next upgrade.
          </p>
        </div>

        {/* BENTO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CATEGORY_TILES.map((cat, index) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => navigateTo('products', { categorySlug: cat.slug })}
                className={`group relative overflow-hidden rounded-3xl h-80 shadow-sm border border-neutral-100 cursor-pointer ${cat.cols}`}
              >
                {/* BACKGROUND IMAGE */}
                <div className="absolute inset-0">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-neutral-950/40 group-hover:bg-neutral-950/50 transition duration-300" />
                </div>

                {/* TEXT CONTENT */}
                <div className="absolute inset-0 p-8 flex flex-col justify-between text-left text-white">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-2.5 w-fit border border-white/10">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-bold tracking-tight">{cat.name}</h3>
                    <p className="text-xs text-neutral-200 font-light max-w-sm">{cat.description}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
