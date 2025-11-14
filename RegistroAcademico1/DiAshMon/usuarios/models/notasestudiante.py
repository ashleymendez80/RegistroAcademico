from django.db import models
from .nota import Nota

class NotaEstudiante(models.Model):
    iddetalle = models.AutoField(primary_key=True, db_column='iddetalle')
    idnota = models.ForeignKey(Nota, on_delete=models.CASCADE, db_column='idnota')
    periodo = models.CharField(max_length=10, choices=[('p1','p1'),('p2','p2'),('p3','p3')], db_column='periodo')
    nombrelabel = models.CharField(max_length=50, db_column='nombrelabel')
    pct = models.DecimalField(max_digits=5, decimal_places=2, db_column='pct')
    nota = models.DecimalField(max_digits=5, decimal_places=2, db_column='nota')

    class Meta:
        db_table = 'notas_estudiante'
        managed = False
