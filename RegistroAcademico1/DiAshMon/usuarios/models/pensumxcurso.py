from django.db import models
from .pensum import Pensum
from .curso import Curso

class PensumXCurso(models.Model):
    id = models.AutoField(primary_key=True)
    pensum = models.ForeignKey(Pensum, on_delete=models.CASCADE, db_column='idpensum')
    curso = models.ForeignKey(Curso, on_delete=models.CASCADE, db_column='idcurso')

    class Meta:
        db_table = "pensumxcurso"
        managed = False

