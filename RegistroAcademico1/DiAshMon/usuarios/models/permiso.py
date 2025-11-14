from django.db import models
class Permiso(models.Model):
    idpermiso = models.AutoField(primary_key=True)
    nombrepermiso = models.CharField(max_length=50)
    descripcion = models.CharField(max_length=200)

    class Meta:
        db_table = 'permisos' 
        managed = False   
