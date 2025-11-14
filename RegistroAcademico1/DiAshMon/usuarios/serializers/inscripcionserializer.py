from rest_framework import serializers
from ..models.inscripcion import Inscripcion
from usuarios.models.inscripcion import Inscripcion
from usuarios.models.estudiante import Estudiante
from usuarios.models.asignacioncurso import AsignacionCurso

class InscripcionSerializer(serializers.ModelSerializer):
    nombre_estudiante = serializers.CharField(
        source='idestudiante.nombresestudiante', read_only=True
    )
    apellido_estudiante = serializers.CharField(
        source='idestudiante.apellidosestudiante', read_only=True
    )

    nombre_curso = serializers.CharField(
        source='idasignacioncurso.idcurso.nombrecurso', read_only=True
    )
    seccion = serializers.CharField(
        source='idasignacioncurso.seccion', read_only=True
    )
    idestudiante = serializers.PrimaryKeyRelatedField(queryset=Estudiante.objects.all(), write_only=True)
    idasignacioncurso = serializers.PrimaryKeyRelatedField(queryset=AsignacionCurso.objects.all(), write_only=True)
    class Meta:
        model = Inscripcion
        fields = ['idinscripcion',
            'fechainscripcion',
            'nombre_estudiante',
            'apellido_estudiante',
            'nombre_curso',
            'seccion',
            'idestudiante',
            'idasignacioncurso']
