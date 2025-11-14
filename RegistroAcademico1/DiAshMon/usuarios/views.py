from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.hashers import check_password
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from usuarios.models.usuario import Usuario
from usuarios.models.estudiante import Estudiante
from usuarios.models.docente import Docente
from usuarios.models.empleado import Empleado
from usuarios.models.aula import Aula
from usuarios.models.carrera import Carrera
from usuarios.models.cicloacademico import CicloAcademico
from usuarios.models.curso import Curso
from usuarios.models.especialidad import Especialidad
from usuarios.models.especialidadxdocente import EspecialidadXDocente
from usuarios.models.facultad import Facultad
from usuarios.models.historialpago import HistorialPago
from usuarios.models.pensum import Pensum
from usuarios.models.inscripcion import Inscripcion
from usuarios.models.pensumxcurso import PensumXCurso
from usuarios.models.permiso import Permiso
from usuarios.models.registropago import RegistroPagos
from usuarios.models.talonario import Talonario
from usuarios.models.tipopago import TipoPago
from usuarios.models.tipotrabajo import TipoTrabajo
from usuarios.models.trabajoxempleado import TrabajoXEmpleado
from usuarios.models.asignacioncurso import AsignacionCurso
from usuarios.models.nota import Nota
from usuarios.models.notasestudiante import NotaEstudiante

from usuarios.serializers.usuarioserializer import UsuarioSerializer
from usuarios.serializers.estudianteserializer import EstudianteSerializer
from usuarios.serializers.docenteserializer import DocenteSerializer
from usuarios.serializers.empleadoserializer import EmpleadoSerializer
from usuarios.serializers.aulaserializer import AulaSerializer
from usuarios.serializers.carreraserializer import CarreraSerializer
from usuarios.serializers.cicloacademicoserializer import CicloAcademicoSerializer
from usuarios.serializers.cursoserializer import CursoSerializer
from usuarios.serializers.especialidadserializer import EspecialidadSerializer
from usuarios.serializers.especialidadxdocente import EspecialidadXDocenteSerializer
from usuarios.serializers.facultadserializer import FacultadSerializer
from usuarios.serializers.historialpagoserializer import HistorialPagoSerializer
from usuarios.serializers.pensumserializer import PensumSerializer
from usuarios.serializers.inscripcionserializer import InscripcionSerializer
from usuarios.serializers.pensumxcursoserializer import PensumXCursoSerializer 
from usuarios.serializers.registropagoserializer import RegistroPagosSerializer 
from usuarios.serializers.permisoserializer import PermisoSerializer 
from usuarios.serializers.talonarioserializer import TalonarioSerializer 
from usuarios.serializers.tipopagoserializer import TipoPagoSerializer
from usuarios.serializers.tipotrabajoserializer import TipoTrabajoSerializer
from usuarios.serializers.trabajoxempleadoserializer import TrabajoXEmpleadoSerializer 
from usuarios.serializers.asignacioncursoserializer import AsignacionCursoSerializer
from usuarios.serializers.notaserializer import NotaSerializer
from usuarios.serializers.notaestudianteserializer import NotaEstudianteSerializer
from usuarios.serializers.inscripcionestudianteserializer import InscripcionEstudianteSerializer

from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.db import connection, transaction
import json

from rest_framework import generics
from usuarios.serializers.inscripcionestudianteserializer import InscripcionEstudianteSerializer



class LoginView(APIView):
    
    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"error": "Debe proporcionar username y password"}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = Usuario.objects.get(username=username)
            if user.estado.lower() != "activo":
                return Response(
                    {"error": "Usuario inactivo, no puede iniciar sesión"}, 
                    status=401
                )
        except Usuario.DoesNotExist:
            return Response({"error": "Credenciales inválidas"}, status=status.HTTP_401_UNAUTHORIZED)
        
        if user.password != password:
            return Response({"error": "Credenciales inválidas"}, status=401)
        
        user.last_login = timezone.now()
        user.save(update_fields=['last_login'])


        refresh = RefreshToken.for_user(user)

        return Response({
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "usuario": {
                "idusuario": user.idusuario,
                "username": user.username,
                "estado": user.estado,
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser,
                "last_login": user.last_login,  # opcional, para frontend
            }
        }, status=status.HTTP_200_OK)

class EstudianteMeView(APIView):
    permission_classes = [IsAuthenticated]  

    def get(self, request):
        try:
            estudiante = Estudiante.objects.get(idusuario=request.user.idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        serializer = EstudianteSerializer(estudiante)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def put(self, request):
        try:
            estudiante = Estudiante.objects.get(idusuario=request.user.idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        serializer = EstudianteSerializer(estudiante, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class EstudianteDetailView(APIView):
    permission_classes = [IsAuthenticated]  

    def get(self, request, idusuario):
        try:
            estudiante = Estudiante.objects.get(idusuario=idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        serializer = EstudianteSerializer(estudiante)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, idusuario):
        try:
            estudiante = Estudiante.objects.get(idusuario=idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        serializer = EstudianteSerializer(estudiante, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DocenteDetailView(APIView):
    def get(self, request, idusuario):
        try:
            docente=Docente.objects.get(idusuario=idusuario)
            serializer=DocenteSerializer(docente)
            return Response(serializer.data)
        except Docente.DoesNotExist:
            return Response({"error": "Docente no encontrado"},status=404)
        

class DocenteListView(APIView):
    def get(self, request):
        docentes = Docente.objects.all()
        serializer = DocenteSerializer(docentes, many=True)
        return Response(serializer.data)
    

class EmpleadoDetailView(APIView):
    def get(self, request, idusuario):
        try:
            empleado = Empleado.objects.get(idusuario=idusuario)
            serializer = EmpleadoSerializer(empleado)
            return Response(serializer.data)
        except Empleado.DoesNotExist:
            return Response({"error": "Empleado no encontrado"}, status=404)


class EmpleadoListView(APIView):
    def get(self, request):
        empleados = Empleado.objects.all()
        serializer = EmpleadoSerializer(empleados, many=True)
        return Response(serializer.data)


class AulaListView(APIView):
    def get(self, request):
        aulas = Aula.objects.all()
        serializer = AulaSerializer(aulas, many=True)
        return Response(serializer.data)
    

class AulaDetailView(APIView):
    def get(self, request, idaula):
        try:
            aula = Aula.objects.get(idaula=idaula)
            serializer = AulaSerializer(aula)
            return Response(serializer.data)
        except Aula.DoesNotExist:
            return Response({"error": "Aula no encontrada"}, status=404)
        

class CarreraListView(APIView):
    def get(self, request):
        carreras = Carrera.objects.all()
        serializer = CarreraSerializer(carreras, many=True)
        return Response(serializer.data)


class CarreraDetailView(APIView):
    def get(self, request, idcarrera):
        try:
            carrera = Carrera.objects.get(idcarrera=idcarrera)
            serializer = CarreraSerializer(carrera)
            return Response(serializer.data)
        except Carrera.DoesNotExist:
            return Response({"error": "Carrera no encontrada"}, status=404)
        

class CicloAcademicoView(APIView):
    def get(self, request):
        ciclos = CicloAcademico.objects.all()
        serializer = CicloAcademicoSerializer(ciclos, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class CicloAcademicoDetailView(APIView):
    def get(self, request, idcicloacademico):
        try:
            ciclo = CicloAcademico.objects.get(idcicloacademico=idcicloacademico)
            serializer = CicloAcademicoSerializer(ciclo)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except CicloAcademico.DoesNotExist:
            return Response({"error": "Ciclo académico no encontrado"}, status=status.HTTP_404_NOT_FOUND)
        

class CursoView(APIView):
    def get(self, request):
        cursos = Curso.objects.all()
        serializer = CursoSerializer(cursos, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CursoDetailView(APIView):
    def get(self, request, idcurso):
        try:
            curso = Curso.objects.get(idcurso=idcurso)
            serializer = CursoSerializer(curso)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Curso.DoesNotExist:
            return Response({"error": "Curso no encontrado"}, status=status.HTTP_404_NOT_FOUND)


class EspecialidadView(APIView):
    def get(self, request):
        especialidades = Especialidad.objects.all()
        serializer = EspecialidadSerializer(especialidades, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class EspecialidadXDocenteView(APIView):
    def get(self, request):
        relaciones = EspecialidadXDocente.objects.all()
        serializer = EspecialidadXDocenteSerializer(relaciones, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class FacultadView(APIView):
    def get(self, request):
        facultades = Facultad.objects.all()
        serializer = FacultadSerializer(facultades, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class FacultadDetailView(APIView):
    def get(self, request, idfacultad):
        try:
            facultad = Facultad.objects.get(idfacultad=idfacultad)
            serializer = FacultadSerializer(facultad)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Facultad.DoesNotExist:
            return Response({"error": "Facultad no encontrada"}, status=status.HTTP_404_NOT_FOUND)

class HistorialPagoView(APIView):
    def get(self, request):
        historial = HistorialPago.objects.all()
        serializer = HistorialPagoSerializer(historial, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class HistorialPagoDetailView(APIView):
    def get(self, request, idhistorialpago):
        try:
            historial = HistorialPago.objects.get(idhistorialpago=idhistorialpago)
            serializer = HistorialPagoSerializer(historial)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except HistorialPago.DoesNotExist:
            return Response({"error": "Historial de pago no encontrado"}, status=status.HTTP_404_NOT_FOUND)
        

class PensumView(APIView):
    def get(self, request):
        pensums = Pensum.objects.all()
        serializer = PensumSerializer(pensums, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class PensumDetailView(APIView):
    def get(self, request, idpensum):
        try:
            pensum = Pensum.objects.get(idpensum=idpensum)
            serializer = PensumSerializer(pensum)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Pensum.DoesNotExist:
            return Response({"error": "Pensum no encontrado"}, status=status.HTTP_404_NOT_FOUND)


class InscripcionView(APIView):
    def get(self, request):
        inscripciones = Inscripcion.objects.all()
        serializer = InscripcionSerializer(inscripciones, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def post(self, request):
        serializer = InscripcionSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class InscripcionDetailView(APIView):
    def get(self, request, idinscripcion):
        try:
            inscripcion = Inscripcion.objects.get(idinscripcion=idinscripcion)
            serializer = InscripcionSerializer(inscripcion)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Inscripcion.DoesNotExist:
            return Response({"error": "Inscripción no encontrada"}, status=status.HTTP_404_NOT_FOUND)

class InscripcionPorCicloView(APIView):
    def get(self, request, idciclo):
        inscripciones = Inscripcion.objects.filter(
            idasignacioncurso__idciclo__idcicloacademico=idciclo
        )
        serializer = InscripcionEstudianteSerializer(inscripciones, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class InscripcionPorEstudianteYCicloView(APIView):
    def get(self, request, idestudiante, idciclo):
        # 🔍 Filtra las inscripciones del estudiante y del ciclo específico
        inscripciones = Inscripcion.objects.filter(
            idestudiante__idestudiante=idestudiante,
            idasignacioncurso__idciclo__idcicloacademico=idciclo
        )

        # Si no hay resultados, devolvemos un mensaje
        if not inscripciones.exists():
            return Response(
                {"mensaje": "No se encontraron inscripciones para este ciclo."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = InscripcionEstudianteSerializer(inscripciones, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class PensumXCursoView(APIView):
    def get(self, request):
        registros = PensumXCurso.objects.all()
        serializer = PensumXCursoSerializer(registros, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class PermisoListView(APIView):
    def get(self, request):
        permisos = Permiso.objects.all()
        serializer = PermisoSerializer(permisos, many=True)
        return Response(serializer.data)

class PermisoDetailView(APIView):
    def get(self, request, pk):
        try:
            permiso = Permiso.objects.get(pk=pk)
            serializer = PermisoSerializer(permiso)
            return Response(serializer.data)
        except Permiso.DoesNotExist:
            return Response({'error': 'Permiso no encontrado'}, status=status.HTTP_404_NOT_FOUND)

class RegistroPagosListView(APIView):
    def get(self, request):
        registros = RegistroPagos.objects.all()
        serializer = RegistroPagosSerializer(registros, many=True)
        return Response(serializer.data)
    def post(self, request):
        serializer = RegistroPagosSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class RegistroPagosDetailView(APIView):
    def get(self, request, pk):
        try:
            registro = RegistroPagos.objects.get(pk=pk)
            serializer = RegistroPagosSerializer(registro)
            return Response(serializer.data)
        except RegistroPagos.DoesNotExist:
            return Response({'error': 'Registro de pago no encontrado'}, status=status.HTTP_404_NOT_FOUND)

class TalonarioListView(APIView):
    def get(self, request):
        talonarios = Talonario.objects.all()
        serializer = TalonarioSerializer(talonarios, many=True)
        return Response(serializer.data)

class TalonarioDetailView(APIView):
    def get(self, request, pk):
        try:
            talonario = Talonario.objects.get(pk=pk)
            serializer = TalonarioSerializer(talonario)
            return Response(serializer.data)
        except Talonario.DoesNotExist:
            return Response({'error': 'Talonario no encontrado'}, status=status.HTTP_404_NOT_FOUND)
        
class TipoPagoListView(APIView):
    def get(self, request):
        items = TipoPago.objects.all()
        serializer = TipoPagoSerializer(items, many=True)
        return Response(serializer.data)

class TipoPagoDetailView(APIView):
    def get(self, request, pk):
        try:
            item = TipoPago.objects.get(pk=pk)
            serializer = TipoPagoSerializer(item)
            return Response(serializer.data)
        except TipoPago.DoesNotExist:
            return Response({'error': 'Tipo de pago no encontrado'}, status=status.HTTP_404_NOT_FOUND)
class TipoTrabajoListView(APIView):
    def get(self, request):
        items = TipoTrabajo.objects.all()
        serializer = TipoTrabajoSerializer(items, many=True)
        return Response(serializer.data)

class TipoTrabajoDetailView(APIView):
    def get(self, request, pk):
        try:
            item = TipoTrabajo.objects.get(pk=pk)
            serializer = TipoTrabajoSerializer(item)
            return Response(serializer.data)
        except TipoTrabajo.DoesNotExist:
            return Response({'error': 'Tipo de trabajo no encontrado'}, status=status.HTTP_404_NOT_FOUND)
class TrabajoXEmpleadoListView(APIView):
    def get(self, request):
        items = TrabajoXEmpleado.objects.all()
        serializer = TrabajoXEmpleadoSerializer(items, many=True)
        return Response(serializer.data)

class TrabajoXEmpleadoDetailView(APIView):
    def get(self, request, pk):
        try:
            item = TrabajoXEmpleado.objects.get(pk=pk)
            serializer = TrabajoXEmpleadoSerializer(item)
            return Response(serializer.data)
        except TrabajoXEmpleado.DoesNotExist:
            return Response({'error': 'Trabajo por empleado no encontrado'}, status=status.HTTP_404_NOT_FOUND)
        
class AsignacionCursoListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            estudiante = Estudiante.objects.get(idusuario=request.user.idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        asignaciones_inscritas = Inscripcion.objects.filter(
            idestudiante=estudiante
        ).values_list('idasignacioncurso', flat=True)

        asignaciones = AsignacionCurso.objects.filter(
            idcurso__idcarrera=estudiante.idcarrera
        ).exclude(idasignacioncurso__in=asignaciones_inscritas)

        serializer = AsignacionCursoSerializer(asignaciones, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class AsignacionCursoDetailView(APIView):
    def get(self, request, idasignacioncurso):
        try:
            asignacion = AsignacionCurso.objects.get(idasignacioncurso=idasignacioncurso)
        except AsignacionCurso.DoesNotExist:
            return Response({"error": "Asignación no encontrada"}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = AsignacionCursoSerializer(asignacion)
        return Response(serializer.data, status=status.HTTP_200_OK)

class InscripcionesEstudianteView(generics.ListAPIView):
    serializer_class = InscripcionEstudianteSerializer

    def get_queryset(self):
        idestudiante = self.kwargs['idestudiante']
        return Inscripcion.objects.filter(idestudiante_id=idestudiante)
    

class HorariosListView(APIView):
    """
    Endpoint para mostrar TODAS las asignaciones de cursos de la carrera del estudiante
    (sin filtrar por inscripciones). Usado en la vista de Horarios.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            estudiante = Estudiante.objects.get(idusuario=request.user.idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        asignaciones = AsignacionCurso.objects.filter(
            idcurso__idcarrera=estudiante.idcarrera
        ).select_related('iddocente', 'idcurso', 'idciclo', 'idaula')

        serializer = AsignacionCursoSerializer(asignaciones, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class PreinscripcionListView(APIView):
   
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            estudiante = Estudiante.objects.get(idusuario=request.user.idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        asignaciones = AsignacionCurso.objects.filter(
            idcurso__idcarrera=estudiante.idcarrera
        ).select_related('iddocente', 'idcurso', 'idciclo', 'idaula')

        serializer = AsignacionCursoSerializer(asignaciones, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class NotaEstudianteListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            estudiante = Estudiante.objects.get(idusuario=request.user.idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)
        ciclo = request.query_params.get('ciclo', None)
        notas = Nota.objects.filter(idestudiante=estudiante.idestudiante)

        if ciclo:
            notas = notas.filter(idasignacioncurso__idciclo=ciclo)
        
        serializer = NotaSerializer(notas, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class NotaDetalleView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, idnota):
        try:
            nota = Nota.objects.get(idnota=idnota)
        except Nota.DoesNotExist:
            return Response({"error": "Nota no encontrada"}, status=status.HTTP_404_NOT_FOUND)
        
        detalle = NotaEstudiante.objects.filter(idnota=nota)
        serializer = NotaEstudianteSerializer(detalle, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class PensumEstudianteView(APIView):
  
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            estudiante = Estudiante.objects.get(idusuario=request.user.idusuario)
        except Estudiante.DoesNotExist:
            return Response({"error": "Estudiante no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        try:
            pensum = Pensum.objects.get(nombrepensum=estudiante.idcarrera.nombrecarrera)
        except Pensum.DoesNotExist:
            return Response({"error": "Pensum no encontrado para esta carrera"}, status=status.HTTP_404_NOT_FOUND)

        asignaciones = AsignacionCurso.objects.filter(
            idpensum=pensum,
            idcurso__idcarrera=estudiante.idcarrera
        ).select_related(
            'idcurso', 'iddocente', 'idciclo', 'idaula'
        ).order_by('idciclo__idcicloacademico', 'idcurso__codigocurso')

        notas_dict = {}
        notas = Nota.objects.filter(idestudiante=estudiante).select_related('idasignacioncurso')
        for nota in notas:
            curso_id = nota.idasignacioncurso.idcurso.idcurso
            ciclo_id = nota.idasignacioncurso.idciclo.idcicloacademico
            key = f"{curso_id}_{ciclo_id}"
            
            notas_dict[key] = {
                'notafinal': float(nota.notafinal) if nota.notafinal else None,
            }

        ciclos = {}
        cursos_vistos = {} 
        contador_materias = {}
        
        for asig in asignaciones:
            ciclo_id = asig.idciclo.idcicloacademico
            curso_id = asig.idcurso.idcurso
            ciclo_nombre = asig.idciclo.nombreciclo
            
            if ciclo_id not in ciclos:
                ciclos[ciclo_id] = {
                    'nombre': ciclo_nombre,
                    'cursos': []
                }
                cursos_vistos[ciclo_id] = set()
                contador_materias[ciclo_id] = 0
            
            if curso_id in cursos_vistos[ciclo_id]:
                continue
            
            cursos_vistos[ciclo_id].add(curso_id)
            contador_materias[ciclo_id] += 1
            num_materia = contador_materias[ciclo_id]
            
            key = f"{curso_id}_{ciclo_id}"
            nota_info = notas_dict.get(key, {})
            nota_final = nota_info.get('notafinal')
            
            status_materia = 'approved' if nota_final and nota_final >= 6.0 else 'pending'
            
            ciclos[ciclo_id]['cursos'].append({
                'numero': num_materia,
                'idcurso': curso_id,
                'codigo': asig.idcurso.codigocurso,
                'nombre': asig.idcurso.nombrecurso,
                'notafinal': nota_final,
                'status': status_materia
            })

        def extraer_numero_ciclo(nombre_ciclo):
            try:
                partes = nombre_ciclo.split('-')
                if len(partes) == 2:
                    año = int(partes[0])
                    periodo = int(partes[1])
                    return (año - 2025) * 2 + periodo
                return 0
            except:
                return 0

        resultado = []
        for ciclo_id in sorted(ciclos.keys()):
            ciclo_data = ciclos[ciclo_id]
            numero_ciclo = extraer_numero_ciclo(ciclo_data['nombre'])
            
            resultado.append({
                'idcicloacademico': ciclo_id,
                'numerociclo': numero_ciclo,
                'titulo': f'Ciclo {numero_ciclo}',
                'nombre_ciclo_academico': ciclo_data['nombre'],
                'cursos': ciclo_data['cursos']
            })

        return Response(resultado, status=status.HTTP_200_OK)
    

def dictfetchall(cursor):
    cols = [col[0] for col in cursor.description]
    return [dict(zip(cols, row)) for row in cursor.fetchall()]

@require_GET
def pagos_cuotas(request):
    estudiante_id = request.GET.get('estudiante_id')
    if not estudiante_id:
        return JsonResponse({"detail": "estudiante_id requerido"}, status=400)

    sql = """
    WITH base AS (
      SELECT
        rp.idpago,
        t.numerotalonario AS npe,
        ca.nombreciclo     AS ciclo,
        rp.fechavencimiento AS vence,
        rp.fechapago        AS pagadoel,
        COALESCE(
          (SELECT hp.montopago
             FROM historial_pago hp
            WHERE hp.idpago = rp.idpago
            ORDER BY hp.idhistorialpago DESC
            LIMIT 1),
          500.00
        ) AS monto,
        CASE WHEN rp.fechapago IS NULL THEN 'Pendiente' ELSE 'Cancelado' END AS estado,
        ROW_NUMBER() OVER (
          PARTITION BY t.idtalonario
          ORDER BY COALESCE(rp.fechavencimiento, rp.fechapago) NULLS LAST, rp.idpago
        ) AS ncuota
      FROM registro_pagos rp
      JOIN talonario t       ON t.idtalonario   = rp.idtalonario
      JOIN inscripcion i     ON i.idinscripcion = t.idinscripcion
      JOIN asignacioncurso ac ON ac.idasignacioncurso = i.idasignacioncurso
      JOIN cicloacademico ca  ON ca.idcicloacademico  = ac.idciclo
      WHERE i.idestudiante = %s
    )
    SELECT
      idpago, npe, ciclo, ncuota,
      TO_CHAR(vence, 'DD/MM/YYYY')   AS vence,
      CASE WHEN pagadoel IS NULL THEN NULL ELSE TO_CHAR(pagadoel, 'DD/MM/YYYY HH24:MI:SS') END AS pagadoel,
      monto, estado
    FROM base
    ORDER BY ciclo, ncuota;
    """
    with connection.cursor() as cur:
        cur.execute(sql, [estudiante_id])
        rows = dictfetchall(cur)

    data = [{
        "idpago": r["idpago"],
        "npe": r["npe"],
        "ciclo": r["ciclo"],
        "ncuota": r["ncuota"],
        "vence": r["vence"],
        "pagadoEl": r["pagadoel"],
        "monto": float(r["monto"] or 0),
        "estado": r["estado"]
    } for r in rows]

    return JsonResponse(data, safe=False)


@require_GET
def pagos_historial(request):
    estudiante_id = request.GET.get('estudiante_id')
    if not estudiante_id:
        return JsonResponse({"detail": "estudiante_id requerido"}, status=400)

    sql = """
    SELECT
      hp.idpago,
      TO_CHAR(hp.fecharegistro, 'DD/MM/YYYY HH24:MI:SS') AS fecha,
      ca.nombreciclo AS ciclo,
      tp.tipopago    AS tipopago,
      hp.clasepago   AS clase,
      hp.montopago   AS monto
    FROM historial_pago hp
    JOIN registro_pagos rp ON rp.idpago = hp.idpago
    JOIN talonario t       ON t.idtalonario = rp.idtalonario
    JOIN inscripcion i     ON i.idinscripcion = t.idinscripcion
    JOIN asignacioncurso ac ON ac.idasignacioncurso = i.idasignacioncurso
    JOIN cicloacademico ca  ON ca.idcicloacademico = ac.idciclo
    JOIN tipo_pago tp       ON tp.idtipopago = hp.idtipopago
    WHERE i.idestudiante = %s
    ORDER BY hp.fecharegistro DESC, hp.idhistorialpago DESC;
    """
    with connection.cursor() as cur:
        cur.execute(sql, [estudiante_id])
        rows = dictfetchall(cur)

    data = [{
        "idpago": r["idpago"],
        "fecha": r["fecha"],
        "ciclo": r["ciclo"],
        "tipopago": r["tipopago"],
        "clase": r["clase"],
        "monto": float(r["monto"] or 0),
    } for r in rows]

    return JsonResponse(data, safe=False)


@csrf_exempt
@require_http_methods(["PATCH", "OPTIONS"])
@transaction.atomic
def pagar_cuota(request, idpago: int):
    if request.method == "OPTIONS":
        return JsonResponse({}, status=200)

    try:
        body = json.loads(request.body or "{}")
    except Exception:
        body = {}
    idtipopago = int(body.get("tipo") or 2) 

    sql = """
    UPDATE registro_pagos
       SET fechapago = NOW(), idtipopago = %s
     WHERE idpago = %s
       AND fechapago IS NULL
    """
    with connection.cursor() as cur:
        cur.execute(sql, [idtipopago, idpago])
        if cur.rowcount == 0:
            return JsonResponse({"detail": "La cuota ya estaba pagada o no existe."}, status=400)

    return JsonResponse({"ok": True, "idpago": idpago})

class UsuarioView(APIView):
    def get(self, request):
        usuarios = Usuario.objects.all().order_by('idusuario')
        serializer = UsuarioSerializer(usuarios, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = UsuarioSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def put(self, request, pk):
        usuario = Usuario.objects.get(idusuario=pk)
        serializer = UsuarioSerializer(usuario, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, pk):
        usuario = Usuario.objects.get(idusuario=pk)
        usuario.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)