from rest_framework import serializers
from ..models.pensumxcurso import PensumXCurso

class PensumXCursoSerializer(serializers.ModelSerializer):
    nombre_pensum = serializers.CharField(source='pensum.nombrepensum', read_only=True)
    nombre_curso = serializers.CharField(source='curso.nombrecurso', read_only=True)

    class Meta:
        model = PensumXCurso
        fields = ['id', 'pensum', 'nombre_pensum', 'curso', 'nombre_curso']
