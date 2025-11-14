from django.db import models

class TipoPago(models.Model):
    idtipopago = models.AutoField(primary_key=True)
    tipopago = models.CharField(max_length=50)

    class Meta:
        db_table = 'tipo_pago'
        managed = False  

