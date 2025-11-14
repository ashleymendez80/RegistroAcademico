from django.contrib import admin
from .models import Usuario
from .models import Permiso
from .models import Facultad
from .models import UsuarioXPermisos
from .models import Carrera
from .models import Pensum
from .models import Curso
from .models import PensumXCurso
from .models import Aula
from .models import CicloAcademico
from .models import Docente
from .models import Especialidad
from .models import EspecialidadXDocente
from .models import Empleado
from .models import TipoTrabajo
from .models import TrabajoXEmpleado
from .models import Estudiante
from .models import AsignacionCurso
from .models import Inscripcion
from .models import Talonario
from .models import TipoPago
from .models import RegistroPagos
from .models import HistorialPago
from .models import Nota
from .models import NotaEstudiante

admin.site.register(Permiso)
admin.site.register(Facultad)
admin.site.register(UsuarioXPermisos)
admin.site.register(Carrera)
admin.site.register(Pensum)
admin.site.register(Curso)
admin.site.register(PensumXCurso)
admin.site.register(Aula)
admin.site.register(CicloAcademico)
admin.site.register(Docente)
admin.site.register(Especialidad)
admin.site.register(EspecialidadXDocente)
admin.site.register(Empleado)
admin.site.register(TipoTrabajo)
admin.site.register(TrabajoXEmpleado)
admin.site.register(Estudiante)
admin.site.register(AsignacionCurso)
admin.site.register(Inscripcion)
admin.site.register(Talonario)
admin.site.register(TipoPago)
admin.site.register(RegistroPagos)
admin.site.register(HistorialPago)
admin.site.register(Nota)
admin.site.register(NotaEstudiante)



from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Usuario

class UsuarioAdmin(BaseUserAdmin):
    list_display = ('username', 'estado', 'is_staff', 'is_superuser')
    list_filter = ('is_staff', 'is_superuser', 'is_active')
    fieldsets = (
        (None, {'fields': ('username', 'password', 'estado')}),
        ('Permisos', {'fields': ('is_staff', 'is_superuser', 'is_active', 'groups', 'user_permissions')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'password1', 'password2', 'estado', 'is_staff', 'is_superuser'),
        }),
    )
    search_fields = ('username',)
    ordering = ('username',)
    filter_horizontal = ('groups', 'user_permissions',)

admin.site.register(Usuario, UsuarioAdmin)
