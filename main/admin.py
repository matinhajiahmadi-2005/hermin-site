from django.contrib import admin
from .models import PortfolioItem, SiteSetting


@admin.register(PortfolioItem)
class PortfolioItemAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "category", "media_type", "is_active", "created_at")
    list_filter = ("category", "media_type", "is_active")
    search_fields = ("title",)
    list_editable = ("category", "media_type", "is_active")
    ordering = ("-created_at",)

    @admin.display(boolean=True, description="ویدیو؟")
    def is_video(self, obj):
        return obj.media_type == "video"


@admin.register(SiteSetting)
class SiteSettingAdmin(admin.ModelAdmin):
    list_display = ("site_name", "logo")
