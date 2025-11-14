# usuarios/models/pagos.py
from django.db import models

class CicloAcademico(models.Model):
    idcicloacademico = models.AutoField(primary_key=True)
    nombreciclo = models.CharField(max_length=10)

    class Meta:
        managed = False
        db_table = 'cicloacademico'


class Talonario(models.Model):
    idtalonario = models.AutoField(primary_key=True)
    numerotalonario = models.CharField(max_length=20)
    idinscripcion = models.IntegerField()

    class Meta:
        managed = False
        db_table = 'talonario'


class RegistroPagos(models.Model):
    idpago = models.AutoField(primary_key=True)
    idempleado = models.IntegerField()
    idtalonario = models.IntegerField()
    fechapago = models.DateField(null=True, blank=True)          
    idtipopago = models.IntegerField()
    fechavencimiento = models.DateField(null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'registro_pagos'


class HistorialPago(models.Model):
    idhistorialpago = models.AutoField(primary_key=True)
    idpago = models.IntegerField()
    fecharegistro = models.DateField()
    idtipopago = models.IntegerField()
    montopago = models.FloatField()
    clasepago = models.CharField(max_length=50)

    class Meta:
        managed = False
        db_table = 'historial_pago'
