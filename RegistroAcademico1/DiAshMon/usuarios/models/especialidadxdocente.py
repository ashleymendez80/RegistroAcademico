from django.db import models
from .especialidad import Especialidad
from .docente import Docente
class EspecialidadXDocente(models.Model):
    idespecialidadxdocente = models.AutoField(primary_key=True, db_column='idespecialidadxdocente')
    idespecialidad = models.ForeignKey(Especialidad,on_delete=models.CASCADE, db_column='idespecialidad')
    iddocente = models.ForeignKey(Docente,on_delete=models.CASCADE,db_column='iddocente')

    class Meta:
        db_table = 'especialidadxdocente'
        managed = False