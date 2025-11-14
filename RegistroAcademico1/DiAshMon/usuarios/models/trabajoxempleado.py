from django.db import models
from .tipotrabajo import TipoTrabajo
from .empleado import Empleado
class TrabajoXEmpleado(models.Model):
    idtrabajoxempleado=models.AutoField(primary_key=True)
    idtipotrabajo=models.ForeignKey(TipoTrabajo,on_delete=models.CASCADE,db_column='idtipotrabajo')
    idempleado=models.ForeignKey(Empleado,on_delete=models.CASCADE,db_column='idempleado')\
    
    class Meta:
        db_table='trabajoxempleado'
        managed=False