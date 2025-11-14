from django.db import models

class CicloAcademico(models.Model):
    idcicloacademico = models.AutoField(primary_key=True)
    nombreciclo = models.CharField(max_length=10)
    fechainicio = models.DateField()
    fechafin = models.DateField()
    estado = models.CharField(max_length=20)

    class Meta:
        db_table = 'cicloacademico'
        managed = False  

    def save(self, *args, **kwargs):
        if self.fechafin < self.fechainicio:
            raise ValueError("La fecha de fin no puede ser anterior a la fecha de inicio")
        super().save(*args, **kwargs)
