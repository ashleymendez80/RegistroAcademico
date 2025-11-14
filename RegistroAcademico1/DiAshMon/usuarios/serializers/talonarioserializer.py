from rest_framework import serializers
from ..models.talonario import Talonario

class TalonarioSerializer(serializers.ModelSerializer):
    nombre_estudiante = serializers.CharField(source='idinscripcion.idestudiante.nombresestudiante', read_only=True)
    apellido_estudiante = serializers.CharField(source='idinscripcion.idestudiante.apellidosestudiante', read_only=True)
    
    class Meta:
        model = Talonario
        fields = [
            "idtalonario",
            "numerotalonario",
            "nombre_estudiante",
            "apellido_estudiante",
        ]
