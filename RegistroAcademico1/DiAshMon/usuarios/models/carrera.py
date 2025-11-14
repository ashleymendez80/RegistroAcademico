from django.db import models
from .facultad import Facultad
from django.core.validators import MinValueValidator, MaxValueValidator

class Carrera(models.Model):
    idcarrera=models.AutoField(primary_key=True)
    nombrecarrera=models.CharField(max_length=100)
    codigocarrera=models.CharField(max_length=10)
    duracioncarrera=models.PositiveSmallIntegerField(
         validators=[MinValueValidator(1), MaxValueValidator(10)]
    )
    idfacultad=models.ForeignKey(Facultad, on_delete=models.CASCADE,db_column='idfacultad')

    class Meta:
        db_table='carrera'
        managed=False
    
   