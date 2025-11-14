from rest_framework import serializers
from ..models.usuario import Usuario

class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = [
            "idusuario",
            "username",
            "password",
            "estado",
            "is_active",
            "is_staff",
            "is_superuser",
            "last_login",
            "date_joined"
        ]
        read_only_fields = ("idusuario", "last_login", "date_joined")
        extra_kwargs = {"password": {"write_only": True, "required": False}}


    def create(self, validated_data):
        return Usuario.objects.create(**validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        if password:
            instance.password = password  
        
        instance.save()
        return instance