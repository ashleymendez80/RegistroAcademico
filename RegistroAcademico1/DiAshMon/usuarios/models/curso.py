from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

from .carrera import Carrera
class Curso(models.Model):
    idcurso=models.AutoField(primary_key=True)
    nombrecurso=models.CharField(max_length=100)
    codigocurso=models.CharField(max_length=10)
    unidadesvalorativas=models.PositiveSmallIntegerField(
         validators=[MinValueValidator(1), MaxValueValidator(10)]
        
    )
    estado=models.CharField(max_length=20)

    idcarrera=models.ForeignKey(Carrera, on_delete=models.CASCADE,db_column='idcarrera')

    class Meta:
        db_table='curso'
        managed=False

