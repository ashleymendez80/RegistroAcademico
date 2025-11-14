from django.db import models
from .estudiante import Estudiante
from .asignacioncurso import AsignacionCurso
class Inscripcion(models.Model):
    idinscripcion=models.AutoField(primary_key=True)
    fechainscripcion=models.DateField()
    idestudiante=models.ForeignKey(Estudiante,on_delete=models.CASCADE,db_column='idestudiante')
    idasignacioncurso=models.ForeignKey(AsignacionCurso,on_delete=models.CASCADE,db_column='idasignacioncurso')

    class Meta:
        db_table='inscripcion'
        managed=False