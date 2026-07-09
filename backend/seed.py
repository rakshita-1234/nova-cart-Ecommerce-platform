import os
import sys
import json
import uuid
from django.utils import timezone
from datetime import timedelta

# Set up django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from django.contrib.auth import get_user_model
from apps.accounts.models import Address
from apps.products.models import Category, Product, Coupon
from apps.reviews.models import Review

User = get_user_model()

def seed_database():
    print("Starting database seeding...")
    
    # Path to db.json
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    db_json_path = os.path.join(root_dir, 'db.json')
    
    if not os.path.exists(db_json_path):
        print(f"db.json not found at {db_json_path}")
        return
        
    with open(db_json_path, 'r') as f:
        data = json.load(f)

    # 1. Create Users
    print("Seeding Users...")
    users_data = data.get('users', [])
    for u_data in users_data:
        uid = u_data.get('id')
        email = u_data.get('email')
        name = u_data.get('name')
        role = u_data.get('role', 'customer')
        avatar = u_data.get('avatar', '')
        
        # Check if user already exists
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'id': uid,
                'name': name,
                'role': role,
                'avatar': avatar,
                'is_staff': (role == 'admin'),
                'is_superuser': (role == 'admin'),
            }
        )
        if created:
            user.set_password('password123')
            user.save()
            print(f"Created user: {email} with role {role}")
            
            # Create user addresses
            addr_list = u_data.get('addresses', [])
            for addr in addr_list:
                Address.objects.create(
                    id=addr.get('id', str(uuid.uuid4())),
                    user=user,
                    name=addr.get('name'),
                    street=addr.get('street'),
                    city=addr.get('city'),
                    state=addr.get('state'),
                    postal_code=addr.get('postalCode'),
                    country=addr.get('country'),
                    phone=addr.get('phone'),
                    is_default=addr.get('isDefault', False)
                )
                print(f"Created address for {email}")
        else:
            print(f"User {email} already exists")

    # 2. Create Categories and Products
    print("Seeding Categories and Products...")
    products_data = data.get('products', [])
    
    # Map category names to icons/slugs
    category_meta = {
        'Electronics': {'icon': 'Laptop', 'slug': 'electronics'},
        'Apparel': {'icon': 'Shirt', 'slug': 'apparel'},
        'Accessories': {'icon': 'ShoppingBag', 'slug': 'accessories'},
        'Office & Living': {'icon': 'Briefcase', 'slug': 'office-living'},
        'Fitness': {'icon': 'Activity', 'slug': 'fitness'},
        'Footwear': {'icon': 'Footprints', 'slug': 'footwear'},
        'Home & Kitchen': {'icon': 'Home', 'slug': 'home-kitchen'},
        'Audio': {'icon': 'Headphones', 'slug': 'audio'},
        'Wearables': {'icon': 'Watch', 'slug': 'wearables'},
    }

    for p_data in products_data:
        cat_name = p_data.get('category', 'General')
        cat_meta = category_meta.get(cat_name, {'icon': 'Layers', 'slug': cat_name.lower().replace(' & ', '-').replace(' ', '-')})
        
        category, created = Category.objects.get_or_create(
            slug=cat_meta['slug'],
            defaults={
                'id': f"cat-{cat_meta['slug']}",
                'name': cat_name,
                'description': f"High quality {cat_name} products.",
                'image': p_data.get('images', [''])[0],
                'icon': cat_meta['icon']
            }
        )
        if created:
            print(f"Created category: {cat_name}")

        pid = p_data.get('id')
        prod, p_created = Product.objects.get_or_create(
            id=pid,
            defaults={
                'name': p_data.get('name'),
                'description': p_data.get('description'),
                'price': p_data.get('price'),
                'original_price': p_data.get('originalPrice'),
                'discount_percentage': p_data.get('discountPercentage'),
                'category': category,
                'brand': p_data.get('brand'),
                'rating': p_data.get('rating', 5.0),
                'review_count': p_data.get('reviewCount', 0),
                'images': p_data.get('images', []),
                'colors': p_data.get('colors', []),
                'sizes': p_data.get('sizes', []),
                'specifications': p_data.get('specifications', {}),
                'stock': p_data.get('stock', 50),
                'featured': p_data.get('featured', False),
                'is_new': p_data.get('isNew', True),
                'deal': p_data.get('deal', False),
            }
        )
        if p_created:
            print(f"Created product: {prod.name}")

    # 3. Create Coupons
    print("Seeding Coupons...")
    coupons = [
        {'code': 'NOVACART10', 'discount_type': 'percentage', 'value': 10.0},
        {'code': 'WELCOME15', 'discount_type': 'fixed', 'value': 15.0},
        {'code': 'MEGA50', 'discount_type': 'percentage', 'value': 50.0},
    ]
    for cp in coupons:
        coupon, created = Coupon.objects.get_or_create(
            code=cp['code'],
            defaults={
                'discount_type': cp['discount_type'],
                'value': cp['value'],
                'expiry_date': timezone.now() + timedelta(days=365),
                'active': True
            }
        )
        if created:
            print(f"Created coupon: {coupon.code}")

    print("Database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
