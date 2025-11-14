from django.db import models
class Pensum(models.Model):
    idpensum=models.AutoField(primary_key=True)
    nombrepensum=models.CharField(max_length=150)
 
    class Meta:
        db_table='pensum'
        managed=False
