from django.contrib import admin
from .models import Videojuego


@admin.register(Videojuego)
class VideojuegoAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre', 'dificultad', 'precio', 'categoria')
    list_filter = ('categoria', 'dificultad')
    search_fields = ('nombre', 'categoria')
    ordering = ('id',)
