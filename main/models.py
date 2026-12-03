from django.db import models

# Create your models here.

class PortfolioItem(models.Model):
    MEDIA_TYPE_CHOICES = (
        ("image", "Image"),
        ("video", "Video"),
    )

    # ✅ دسته‌بندی‌ها (همون‌هایی که گفتی)
    CATEGORY_CHOICES = (
        ("makeup", "میکاپ و گریم"),
        ("hair_style", "شینیون و استایل مو"),
        ("color", "رنگ و لایت"),
        ("skin", "پوست و پاکسازی"),
        ("nail", "ناخن و طراحی"),
        ("party_makeup", "میکاپ مجلسی"),
    )

    title = models.CharField(max_length=200, blank=True)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    media_type = models.CharField(max_length=10, choices=MEDIA_TYPE_CHOICES)
    file = models.FileField(upload_to="portfolio/")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title or f"Portfolio ({self.get_category_display()})"
    
from django.db import models

class SiteSetting(models.Model):
    site_name = models.CharField(max_length=120, default="HermIn")
    logo = models.ImageField(upload_to="site/", blank=True, null=True)
    
    def __str__(self):
        return "Site Settings"
from django.db.models.signals import post_delete
from django.dispatch import receiver

@receiver(post_delete, sender=PortfolioItem)
def delete_file_on_item_delete(sender, instance, **kwargs):
    if instance.file:
        instance.file.delete(save=False)
@property
def is_video(self):
        return self.media_type == "video"



