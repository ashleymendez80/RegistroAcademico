from rest_framework import serializers
from ..models.especialidadxdocente import EspecialidadXDocente

class EspecialidadXDocenteSerializer(serializers.ModelSerializer):
    class Meta:
        model = EspecialidadXDocente
        fields = ["idespecialidadxdocente", "idespecialidad", "iddocente"]
