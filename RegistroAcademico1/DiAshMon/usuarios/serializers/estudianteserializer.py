from rest_framework import serializers
from ..models.estudiante import Estudiante
from ..models.carrera import Carrera

class EstudianteSerializer(serializers.ModelSerializer):
    idusuario = serializers.PrimaryKeyRelatedField(read_only=True)
    nombre_carrera = serializers.CharField(source='idcarrera.nombrecarrera', read_only=True)
    idcarrera = serializers.PrimaryKeyRelatedField(queryset=Carrera.objects.all(), write_only=True, required=False)
    codigo_carrera = serializers.CharField(source='idcarrera.codigocarrera', read_only=True)
    
    class Meta:
        model = Estudiante
        fields = [
            "idestudiante",
            "nombresestudiante",
            "apellidosestudiante",
            "correoestudiante",
            "telefonoestudiante",
            "nacimientoestudiante",
            "direccionestudiante",
            "generoestudiante",
            "carnetestudiante",
            "estadoestudiante",
            "idusuario",
            "nombre_carrera",
            "codigo_carrera",
            "idcarrera"
        ]
