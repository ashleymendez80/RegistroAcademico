from rest_framework import serializers
from ..models.notasestudiante import NotaEstudiante

class NotaEstudianteSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotaEstudiante
        fields = [
            "iddetalle",
            "idnota",
            "periodo",
            "nombrelabel",
            "pct",
            "nota"
        ]
