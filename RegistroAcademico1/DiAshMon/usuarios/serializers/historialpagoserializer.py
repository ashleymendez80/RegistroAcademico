from rest_framework import serializers
from ..models.historialpago import HistorialPago

class HistorialPagoSerializer(serializers.ModelSerializer):
    nombre_tipo_pago = serializers.CharField(source='idtipopago.tipopago', read_only=True)

    class Meta:
        model = HistorialPago
        fields = [
            "idhistorialpago",
            "idpago",       
            "fecharegistro",
            "nombre_tipo_pago", 
            "montopago",
            "clasepago"
        ]
