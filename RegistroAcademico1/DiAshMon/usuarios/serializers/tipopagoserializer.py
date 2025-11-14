from rest_framework import serializers
from ..models.tipopago import TipoPago
class TipoPagoSerializer(serializers.ModelSerializer):
    class Meta:
        model = TipoPago
        fields = [
            "idtipopago",
            "tipopago"
        ]