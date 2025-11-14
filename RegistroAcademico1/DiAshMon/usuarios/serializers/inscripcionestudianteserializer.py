from rest_framework import serializers
from usuarios.models.inscripcion import Inscripcion

class InscripcionEstudianteSerializer(serializers.ModelSerializer):
    nombre_curso = serializers.CharField(
        source='idasignacioncurso.idcurso.nombrecurso', read_only=True
    )
    codigo_curso = serializers.CharField(
        source='idasignacioncurso.idcurso.codigocurso', read_only=True
    )
    seccion = serializers.CharField(
        source='idasignacioncurso.seccion', read_only=True
    )
    ciclo = serializers.CharField(
        source='idasignacioncurso.idciclo.nombreciclo', read_only=True
    )
    idciclo = serializers.IntegerField(
        source='idasignacioncurso.idciclo.idcicloacademico', read_only=True
    )
    class Meta:
        model = Inscripcion
        fields = ['idinscripcion', 'nombre_curso', 'codigo_curso', 'seccion', 'ciclo','idciclo', 'fechainscripcion']
