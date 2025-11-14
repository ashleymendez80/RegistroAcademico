from rest_framework import serializers
from ..models.asignacioncurso import AsignacionCurso

class AsignacionCursoSerializer(serializers.ModelSerializer):
    nombre_docente = serializers.CharField(source='iddocente.nombresempleado', read_only=True)
    apellido_docente = serializers.CharField(source='iddocente.apellidosempleado', read_only=True)
    nombre_curso = serializers.CharField(source='idcurso.nombrecurso', read_only=True)
    codigo_curso = serializers.CharField(source='idcurso.codigocurso', read_only=True)
    nombre_ciclo = serializers.CharField(source='idciclo.nombreciclo', read_only=True)
    nombre_aula = serializers.CharField(source='idaula.nombreaula', read_only=True)
    capacidad_aula = serializers.IntegerField(source='idaula.capacidad', read_only=True)
    nombre_pensum = serializers.CharField(source='idpensum.nombrepensum', read_only=True)  # ← NUEVO
    idciclo = serializers.IntegerField(source='idciclo.idcicloacademico', read_only=True)

    class Meta:
        model = AsignacionCurso
        fields = [
            "idasignacioncurso",
            "seccion",
            "nombre_curso",
            "dias",
            "horas",
            "nombre_docente",
            "apellido_docente",
            "codigo_curso",
            "nombre_ciclo",
            "nombre_aula",
            "capacidad_aula",
            "nombre_pensum",
            "idciclo" 
        ]
