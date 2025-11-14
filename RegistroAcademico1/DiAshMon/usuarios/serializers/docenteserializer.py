from rest_framework import serializers
from ..models.docente import Docente

class DocenteSerializer(serializers.ModelSerializer):
    class Meta:
        model=Docente
        fields=[
            "iddocente",
            "nombredocente",
            "apellidodocente",
            "correodocente",
            "telefonodocente",
            "tipocontratodocente",
            "estadodocente",
            "idusuario"
        ]