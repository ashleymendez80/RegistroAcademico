from rest_framework import serializers
from ..models.carrera import Carrera

class CarreraSerializer(serializers.ModelSerializer):
    nombre_facultad = serializers.CharField(source='idfacultad.nombrefacultad', read_only=True)
    class Meta:
        model = Carrera
        fields = [
            "idcarrera",
            "nombrecarrera",
            "codigocarrera",
            "duracioncarrera",
            "nombre_facultad"
        ]
