from rest_framework import serializers
from .models import Videojuego


class VideojuegoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Videojuego
        fields = '__all__'

    def validate_dificultad(self, value):
        if not (1 <= value <= 10):
            raise serializers.ValidationError(
                'La dificultad debe ser un número entero entre 1 y 10.'
            )
        return value

    def validate_precio(self, value):
        if value < 0:
            raise serializers.ValidationError('El precio no puede ser un valor negativo.')
        return value

    def validate_nombre(self, value):
        if not value.strip():
            raise serializers.ValidationError('El nombre no puede estar vacío.')
        return value.strip()

    def validate_categoria(self, value):
        if not value.strip():
            raise serializers.ValidationError('La categoría no puede estar vacía.')
        return value.strip()
