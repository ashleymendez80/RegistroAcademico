from django.db import models
from .registropago import RegistroPagos
from .tipopago import TipoPago

class HistorialPago(models.Model):
    idhistorialpago = models.AutoField(primary_key=True)
    idpago = models.ForeignKey(RegistroPagos, on_delete=models.CASCADE, db_column='idpago')
    fecharegistro = models.DateField()
    idtipopago = models.ForeignKey(TipoPago, on_delete=models.CASCADE, db_column='idtipopago')
    montopago = models.DecimalField(max_digits=10, decimal_places=2)
    clasepago = models.CharField(max_length=50)

    class Meta:
        db_table = 'historial_pago'
        managed = False
        