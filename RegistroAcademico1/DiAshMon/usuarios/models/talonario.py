from django.db import models
from .inscripcion import Inscripcion
class Talonario(models.Model):
    idtalonario=models.AutoField(primary_key=True)
    numerotalonario=models.CharField(max_length=20)
    idinscripcion=models.ForeignKey(Inscripcion,on_delete=models.CASCADE,db_column='idinscripcion')

    class Meta:
        db_table='talonario'
        managed=False