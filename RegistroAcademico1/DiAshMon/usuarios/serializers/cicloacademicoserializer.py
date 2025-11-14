from rest_framework import serializers
from ..models.cicloacademico import CicloAcademico

class CicloAcademicoSerializer(serializers.ModelSerializer):
    class Meta:
        model = CicloAcademico
        fields = [
            "idcicloacademico",
            "nombreciclo",
            "fechainicio",
            "fechafin",
            "estado"
        ]