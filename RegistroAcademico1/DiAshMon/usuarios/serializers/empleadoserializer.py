from rest_framework import serializers
from ..models.empleado import Empleado

class EmpleadoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Empleado
        fields = [
            "idempleado",
            "nombresempleado",
            "apellidosempleado",
            "correoempleado",
            "telefonoempleado",
            "tipocontratoempleado",
            "estadoempleado",
            "idusuario"
        ]