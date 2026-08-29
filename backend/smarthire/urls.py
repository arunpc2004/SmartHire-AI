"""URL configuration for SmartHire AI."""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def api_root(request):
    return JsonResponse({
        "name": "SmartHire AI API",
        "status": "running",
        "frontend": "http://localhost:5173",
        "endpoints": {
            "auth": "/api/auth/",
            "jobs": "/api/jobs/",
            "resumes": "/api/resumes/",
            "ai": "/api/ai/",
            "admin": "/admin/",
        },
    })


urlpatterns = [
    path("", api_root, name="api-root"),
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.users.urls")),
    path("api/jobs/", include("apps.jobs.urls")),
    path("api/resumes/", include("apps.resumes.urls")),
    path("api/ai/", include("apps.ai_engine.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
