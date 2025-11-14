from rest_framework import serializers
from ..models.trabajoxempleado import TrabajoXEmpleado

class TrabajoXEmpleadoSerializer(serializers.ModelSerializer):
    nombre_trabajo = serializers.CharField(source='idtipotrabajo.nombretrabajo', read_only=True)
    sueldo = serializers.FloatField(source='idtipotrabajo.sueldo', read_only=True)

    nombre_empleado = serializers.CharField(source='idempleado.nombresempleado', read_only=True)
    apellido_empleado = serializers.CharField(source='idempleado.apellidosempleado', read_only=True)

    class Meta:
        model = TrabajoXEmpleado
        fields = [
            "idtrabajoxempleado",
            "nombre_trabajo",
            "sueldo",
            "nombre_empleado",
            "apellido_empleado"
        ]
