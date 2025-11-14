from django.db import models
from .empleado import Empleado
from .talonario import Talonario
from .tipopago import TipoPago

class RegistroPagos(models.Model):
    idpago = models.AutoField(primary_key=True)
    idempleado = models.ForeignKey(Empleado, on_delete=models.CASCADE, db_column='idempleado')
    idtalonario = models.ForeignKey(Talonario, on_delete=models.CASCADE, db_column='idtalonario')
    fechapago = models.DateField()
    idtipopago = models.ForeignKey(TipoPago, on_delete=models.CASCADE, db_column='idtipopago')
    fechavencimiento = models.DateField()

    class Meta:
        db_table = 'registro_pagos'
        managed = False 
