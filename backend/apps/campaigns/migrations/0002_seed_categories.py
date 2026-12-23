from django.db import migrations

CATEGORIES = [
    ("healthcare", "الصحة والعلاج", "Santé et soins", "Healthcare & medical", False),
    ("humanitarian", "العمل الإنساني", "Humanitaire", "Humanitarian", False),
    ("education", "التعليم", "Éducation", "Education", False),
    ("business", "المشاريع الصغيرة وريادة الأعمال", "Petites entreprises et entrepreneuriat", "Small business & entrepreneurship", True),
    ("community", "المبادرات المجتمعية", "Initiatives communautaires", "Community initiatives", False),
    ("other", "أخرى", "Autre", "Other", False),
]


def seed(apps, schema_editor):
    Category = apps.get_model("campaigns", "Category")
    for slug, ar, fr, en, noeq in CATEGORIES:
        Category.objects.update_or_create(
            slug=slug, defaults=dict(name_ar=ar, name_fr=fr, name_en=en, requires_no_equity_notice=noeq))


class Migration(migrations.Migration):
    dependencies = [("campaigns", "0001_initial")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
