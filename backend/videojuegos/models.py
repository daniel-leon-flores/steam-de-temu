from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class Videojuego(models.Model):
    nombre = models.CharField(max_length=200)
    dificultad = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)]
    )
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    categoria = models.CharField(max_length=100)

    class Meta:
        db_table = 'videojuego'
        verbose_name = 'Videojuego'
        verbose_name_plural = 'Videojuegos'
        ordering = ['id']

    def __str__(self):
        return self.nombre
