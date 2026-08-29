from django.contrib import admin

from .models import Resume


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "ats_score", "is_primary", "created_at")
    list_filter = ("is_primary",)
    search_fields = ("title", "user__username")
