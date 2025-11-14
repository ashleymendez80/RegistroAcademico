from django.db import models
from .usuario import Usuario
class Empleado(models.Model):
    idempleado=models.AutoField(primary_key=True)
    nombresempleado=models.CharField(max_length=50)
    apellidosempleado=models.CharField(max_length=50)
    correoempleado=models.CharField(max_length=100)
    telefonoempleado=models.CharField(max_length=15)
    tipocontratoempleado=models.CharField(max_length=30)
    estadoempleado=models.CharField(max_length=20)
    idusuario=models.ForeignKey(Usuario,on_delete=models.CASCADE,db_column='idusuario')

    class Meta:
        db_table='empleado'
        managed=False