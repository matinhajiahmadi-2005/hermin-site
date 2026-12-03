from django.shortcuts import render
from .models import PortfolioItem, SiteSetting


def _site_settings():
    # یک رکورد تنظیمات می‌گیریم (اگر نبود None)
    return SiteSetting.objects.first()



def home(request):
    portfolio_items = PortfolioItem.objects.filter(is_active=True).order_by("-created_at")[:6]
    return render(request, "main/home.html", {"portfolio_items": portfolio_items})


def services(request):
    return render(request, "main/services.html", {"site": _site_settings()})


def about(request):
    return render(request, "main/about.html", {"site": _site_settings()})


def contact(request):
    return render(request, "main/contact.html", {"site": _site_settings()})


def portfolio(request):
    # ✅ همه آیتم‌ها
    items = PortfolioItem.objects.filter(is_active=True).order_by("-created_at")

    # ✅ گروه‌بندی بر اساس دسته‌بندی
    grouped = {}
    for it in items:
        label = it.get_category_display()
        grouped.setdefault(label, []).append(it)

    return render(
        request,
        "main/portfolio.html",
        {"grouped": grouped, "site": _site_settings()},
    )
