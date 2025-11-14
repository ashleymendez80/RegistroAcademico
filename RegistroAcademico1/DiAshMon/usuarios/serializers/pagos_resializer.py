# usuarios/serializers/pagos_serializer.py
from rest_framework import serializers

class CuotaSerializer(serializers.Serializer):
    idpago = serializers.IntegerField()
    ciclo = serializers.CharField()
    vence = serializers.DateField(allow_null=True)
    pagadoEl = serializers.DateField(allow_null=True)
    monto = serializers.DecimalField(max_digits=10, decimal_places=2)
    estado = serializers.CharField()
    ncuota = serializers.IntegerField()


class HistorialSerializer(serializers.Serializer):
    idpago = serializers.IntegerField()
    fecha = serializers.DateField(source='fecharegistro')
    tipopago = serializers.CharField()
    monto = serializers.DecimalField(max_digits=10, decimal_places=2)
    clase = serializers.CharField()
    ciclo = serializers.CharField()
