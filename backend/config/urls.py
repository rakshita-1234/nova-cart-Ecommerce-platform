import os
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve as django_serve

def safe_serve(request, path, document_root=None, **kwargs):
    if document_root:
        full_path = os.path.join(document_root, path)
        if not os.path.exists(full_path):
            try:
                os.makedirs(os.path.dirname(full_path), exist_ok=True)
                # 1x1 transparent PNG bytes
                tiny_png = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\rIDATx\x9cc`\x00\x01\x00\x00\xff\xff\x03\x00\x00\x06\x00\x05\x57G\x2f\xdf\x00\x00\x00\x00IEND\xaeB`\x82'
                with open(full_path, 'wb') as f:
                    f.write(tiny_png)
            except Exception:
                pass
    return django_serve(request, path, document_root=document_root, **kwargs)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('apps.accounts.urls')),
    path('api/', include('apps.products.urls')),
    path('api/cart/', include('apps.cart.urls')),
    path('api/orders/', include('apps.orders.urls')),
    path('api/', include('apps.reviews.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, view=safe_serve, document_root=settings.MEDIA_ROOT)
