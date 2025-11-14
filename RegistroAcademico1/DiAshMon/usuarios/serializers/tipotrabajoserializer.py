from rest_framework import serializers
from ..models.tipotrabajo import TipoTrabajo
class TipoTrabajoSerializer(serializers.ModelSerializer):
    class Meta:
        model = TipoTrabajo
        fields = [
            "idtipotrabajo",
            "nombretrabajo",
            "sueldo"
        ]