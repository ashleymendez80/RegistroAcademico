from rest_framework import serializers
from ..models.pensum import Pensum

class PensumSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pensum
        fields = ['idpensum', 'nombrepensum']
