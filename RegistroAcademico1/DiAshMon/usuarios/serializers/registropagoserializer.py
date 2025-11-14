from rest_framework import serializers
from ..models.registropago import RegistroPagos
from usuarios.models.empleado import Empleado
from usuarios.models.talonario import Talonario
from usuarios.models.tipopago import TipoPago

class RegistroPagosSerializer(serializers.ModelSerializer):
    nombre_empleado = serializers.CharField(source='idempleado.nombresempleado', read_only=True)
    apellido_empleado = serializers.CharField(source='idempleado.apellidosempleado', read_only=True)

    numero_talonario = serializers.CharField(source='idtalonario.numerotalonario', read_only=True)

    nombre_tipo_pago = serializers.CharField(source='idtipopago.tipopago', read_only=True)
    idempleado = serializers.PrimaryKeyRelatedField(queryset=Empleado.objects.all(), write_only=True)
    idtalonario = serializers.PrimaryKeyRelatedField(queryset=Talonario.objects.all(), write_only=True)
    idtipopago = serializers.PrimaryKeyRelatedField(queryset=TipoPago.objects.all(), write_only=True)
    class Meta:
        model = RegistroPagos
        fields = [
            "idpago",
            "nombre_empleado",
            "apellido_empleado",
            "numero_talonario",
            "fechapago",
            "nombre_tipo_pago",
            "fechavencimiento",
            "idempleado",
            "idtalonario",
            "idtipopago"
        ]
