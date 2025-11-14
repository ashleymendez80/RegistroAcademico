from django.db import models
from .estudiante import Estudiante
from .asignacioncurso import AsignacionCurso

class Nota(models.Model):
    idnota = models.AutoField(primary_key=True, db_column='idnota')
    idestudiante = models.ForeignKey(Estudiante, on_delete=models.CASCADE, db_column='idestudiante')
    idasignacioncurso = models.ForeignKey(AsignacionCurso, on_delete=models.CASCADE, db_column='idasignacioncurso')
    p1 = models.DecimalField(max_digits=5, decimal_places=2, db_column='p1')
    p2 = models.DecimalField(max_digits=5, decimal_places=2, db_column='p2')
    p3 = models.DecimalField(max_digits=5, decimal_places=2, db_column='p3')
    promedio = models.DecimalField(max_digits=5, decimal_places=2, db_column='promedio')
    complementario = models.DecimalField(max_digits=5, decimal_places=2, db_column='complementario')
    notafinal = models.DecimalField(max_digits=5, decimal_places=2, db_column='notafinal')
    asistencia = models.CharField(max_length=10, choices=[('Presente','Presente'),('Ausente','Ausente')], db_column='asistencia')

    class Meta:
        db_table = 'notas'
        managed = False
