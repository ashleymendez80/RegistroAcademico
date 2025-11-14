from rest_framework import serializers
from ..models.especialidad import Especialidad

class EspecialidadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Especialidad
        fields = ["idespecialidad", "especialidad"]
