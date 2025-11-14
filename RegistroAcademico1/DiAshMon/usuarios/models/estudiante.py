from django.db import models
from .carrera import Carrera
from .usuario import Usuario

class Estudiante(models.Model):
    idestudiante = models.AutoField(primary_key=True)
    nombresestudiante = models.CharField(max_length=50)
    apellidosestudiante = models.CharField(max_length=50)
    correoestudiante = models.CharField(max_length=100)
    telefonoestudiante = models.CharField(max_length=15)
    nacimientoestudiante = models.DateField()
    direccionestudiante = models.CharField(max_length=200)

    GENERO_OPCIONES = [
        ('M', 'Masculino'),
        ('F', 'Femenino'),
    ]
    generoestudiante = models.CharField(max_length=1, choices=GENERO_OPCIONES)

    carnetestudiante = models.CharField(max_length=20)
    estadoestudiante = models.CharField(max_length=20)

    idcarrera = models.ForeignKey(Carrera, on_delete=models.CASCADE, db_column='idcarrera')
    idusuario = models.ForeignKey(Usuario, on_delete=models.CASCADE, db_column='idusuario')

    class Meta:
        db_table = 'estudiante'
        managed = False  
