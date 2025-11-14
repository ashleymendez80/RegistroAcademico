from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

class Aula(models.Model):
    idaula = models.AutoField(primary_key=True)
    codigo = models.CharField(max_length=10)
    tipo = models.CharField(max_length=50)
    capacidad = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(200)]
    )

    class Meta:
        db_table = 'aula'
        managed = False
