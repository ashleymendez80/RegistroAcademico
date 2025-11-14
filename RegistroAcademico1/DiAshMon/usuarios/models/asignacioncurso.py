from django.db import models
from .docente import Docente
from .curso import Curso
from .cicloacademico import CicloAcademico
from .aula import Aula
from .pensum import Pensum

class AsignacionCurso(models.Model):
    idasignacioncurso=models.AutoField(primary_key=True)
    seccion=models.CharField(max_length=5)
    dias = models.CharField(max_length=30)  
    horas = models.CharField(max_length=60)
    iddocente=models.ForeignKey(Docente,on_delete=models.CASCADE,db_column='iddocente')
    idcurso=models.ForeignKey(Curso,on_delete=models.CASCADE,db_column='idcurso')
    idciclo=models.ForeignKey(CicloAcademico,on_delete=models.CASCADE,db_column='idciclo')
    idaula=models.ForeignKey(Aula,on_delete=models.CASCADE,db_column='idaula')
    idpensum = models.ForeignKey(Pensum, on_delete=models.CASCADE, db_column='idpensum', null=True, blank=True)  # ← NUEVO


    class Meta:
        db_table='asignacioncurso'
        managed=False