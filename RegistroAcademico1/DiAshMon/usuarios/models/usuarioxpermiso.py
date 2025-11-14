from django.db import models
from .usuario import Usuario
from .permiso import Permiso

class UsuarioXPermisos(models.Model):
    idusuarioxpermisos = models.AutoField(primary_key=True, db_column='idusuarioxpermisos')
    idusuario = models.ForeignKey(Usuario, on_delete=models.CASCADE, db_column='idusuario')
    idpermiso = models.ForeignKey(Permiso, on_delete=models.CASCADE, db_column='idpermiso')

    class Meta:
        db_table = 'usuarioxpermisos'
        managed = False 






