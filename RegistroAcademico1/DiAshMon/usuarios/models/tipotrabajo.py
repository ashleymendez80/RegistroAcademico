from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

class TipoTrabajo(models.Model):
    idtipotrabajo=models.AutoField(primary_key=True)
    nombretrabajo=models.CharField(max_length=50)
    sueldo = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0)], 
    )
    class Meta:
        db_table='tipotrabajo'
        managed=False