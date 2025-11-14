from rest_framework import serializers
from ..models.curso import Curso

class CursoSerializer(serializers.ModelSerializer):
    nombre_carrera = serializers.CharField(source='idcarrera.nombrecarrera', read_only=True)
    class Meta:
        model = Curso
        fields = [
            "idcurso",
            "nombrecurso",
            "codigocurso",
            "unidadesvalorativas",
            "estado",
            "nombre_carrera"
        ]
