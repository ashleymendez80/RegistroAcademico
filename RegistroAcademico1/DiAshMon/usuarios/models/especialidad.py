from django.db import models
class Especialidad(models.Model):
    idespecialidad=models.AutoField(primary_key=True)
    especialidad=models.CharField(max_length=100)

    class Meta:
        db_table=  'especialidad'
        managed=False