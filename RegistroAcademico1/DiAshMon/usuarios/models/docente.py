from django.db import models
from .usuario import Usuario
class Docente(models.Model):
    iddocente=models.AutoField(primary_key=True)
    nombredocente=models.CharField(max_length=100)
    apellidodocente=models.CharField(max_length=100)
    correodocente=models.CharField(max_length=150)
    telefonodocente=models.CharField(max_length=9)
    tipocontratodocente=models.CharField(max_length=50)
    estadodocente=models.CharField(max_length=20)
    idusuario=models.ForeignKey(Usuario,on_delete=models.CASCADE,db_column='idusuario')

    class Meta:
        db_table='docente'
        managed=False