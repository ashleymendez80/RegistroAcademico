from django.db import models
class Facultad(models.Model):
    idfacultad = models.AutoField(primary_key=True)
    nombrefacultad = models.CharField(max_length=100)
    codigofacultad = models.CharField(max_length=10)

    class Meta:
        db_table = 'facultad' 
        managed = False   



