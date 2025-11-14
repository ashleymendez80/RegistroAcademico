from rest_framework import serializers
from ..models.facultad import Facultad

class FacultadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Facultad
        fields = ["idfacultad", "nombrefacultad", "codigofacultad"]
