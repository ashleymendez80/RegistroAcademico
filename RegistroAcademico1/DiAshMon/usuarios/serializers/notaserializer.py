from rest_framework import serializers
from ..models.nota import Nota
from ..models.notasestudiante import NotaEstudiante
from .notaestudianteserializer import NotaEstudianteSerializer
from .asignacioncursoserializer import AsignacionCursoSerializer  # tu serializer de curso

class NotaSerializer(serializers.ModelSerializer):
    detalle = serializers.SerializerMethodField()
    asignacioncurso = AsignacionCursoSerializer(source='idasignacioncurso', read_only=True)

    class Meta:
        model = Nota
        fields = [
            "idnota",
            "idestudiante",
            "idasignacioncurso",
            "asignacioncurso",  
            "p1",
            "p2",
            "p3",
            "promedio",
            "complementario",
            "notafinal",
            "asistencia",
            "detalle"
        ]

    def get_detalle(self, obj):
        detalles = NotaEstudiante.objects.filter(idnota=obj)
        serializer = NotaEstudianteSerializer(detalles, many=True)
        result = {"p1": [], "p2": [], "p3": []}
        for d in serializer.data:
            d['key'] = f"{d['iddetalle']}_{d['periodo']}"
            periodo = d['periodo']
            if periodo in result:
                result[periodo].append(d)
        return result
