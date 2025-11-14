from rest_framework import serializers
from ..models.aula import Aula
class AulaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Aula
        fields = [
            "idaula",
            "codigo",
            "tipo",
            "capacidad"
        ]