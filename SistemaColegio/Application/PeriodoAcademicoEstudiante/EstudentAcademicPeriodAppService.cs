using Application.PeriodoAcademicoEstudiante.DTOs;
using Domain.Entities;
using Infraestructure.Data;
using Infraestructure.Repository;
using System;
using System.Collections.Generic;
using System.Text;

namespace Application.PeriodoAcademicoEstudiante
{

    public class EstudentAcademicPeriodAppService : IEstudentAcademicPeriodAppService
    {
        private readonly GeneralRepository<EstudentAcademicPeriod> _studentAcademicPeriodRepository;
        private readonly GeneralRepository<Estudent> _estudentRepository;
        private readonly GeneralRepository<Period> _periodRepository;
        private readonly GeneralRepository<SessionPeriod> _sessionPeriodRepository;
        private readonly GeneralRepository<Session> _sessionRepository;
        private readonly GeneralRepository<Classroom> _classroomRepository;
        private readonly GeneralRepository<CoursePeriod> _coursePeriodRepository;
        private readonly MyDataContext _context;

        public EstudentAcademicPeriodAppService(GeneralRepository<EstudentAcademicPeriod> studentAcademicPeriodRepository, GeneralRepository<Estudent> estudentRepository, GeneralRepository<Period> periodRepository,
            GeneralRepository<SessionPeriod> sessionPeriodRepository,
            GeneralRepository<Session> sessionRepository,
            GeneralRepository<Classroom> classroomRepository,
            GeneralRepository<CoursePeriod> coursePeriodRepository,
            MyDataContext context)
        {
            _studentAcademicPeriodRepository =
                studentAcademicPeriodRepository;

            _estudentRepository =
                estudentRepository;

            _periodRepository =
                periodRepository;

            _sessionPeriodRepository =
                sessionPeriodRepository;

            _sessionRepository =
                sessionRepository;

            _classroomRepository =
                classroomRepository;

            _coursePeriodRepository =
                coursePeriodRepository;

            _context = context;
        }

        // AGREGAR MATRÍCULA ACADÉMICA
        public async Task<EstudentAcademicPeriodDto> AddStudentAcademicPeriod(
            EstudentAcademicPeriodDto studentAcademicPeriod)
        {
            // 1. Validar estudiante
            var student =
                await _estudentRepository.GetById(
                    studentAcademicPeriod.IdEstudiante);

            if (student == null ||
                student.IsDelete == '1' ||
                student.Activo != '1')
            {
                throw new Exception(
                    "El estudiante no existe o está inactivo.");
            }

            // 2. Validar período académico
            var period =
                await _periodRepository.GetById(
                    studentAcademicPeriod.IdPeriodo);

            if (period == null ||
                period.IsDelete == '1' ||
                period.Activo != '1')
            {
                throw new Exception(
                    "El período académico no existe o está inactivo.");
            }

            // 3. Validar que el estudiante no tenga
            // otra matrícula en el mismo período
            var academicRecords =
                await _studentAcademicPeriodRepository.GetAll();

            var alreadyRegistered = academicRecords.Any(x =>
                x.IdEstudiante == student.IdEstudiante &&
                x.IdPeriodo == period.IdPeriodo &&
                x.IsDelete == '0');

            if (alreadyRegistered)
            {
                throw new Exception(
                    "El estudiante ya tiene una matrícula registrada en este período.");
            }

            // 4. Validar SessionPeriod
            var sessionPeriod =
                await _sessionPeriodRepository.GetById(
                    studentAcademicPeriod.IdSessionPeriod);

            if (sessionPeriod == null ||
                sessionPeriod.IsDelete == '1' ||
                sessionPeriod.Activo != '1')
            {
                throw new Exception(
                    "El SessionPeriod no existe o está inactivo.");
            }

            if (sessionPeriod.IdPeriodo != period.IdPeriodo)
            {
                throw new Exception(
                    "El SessionPeriod no pertenece al período seleccionado.");
            }

            // 5. Validar sección
            var session =
                await _sessionRepository.GetById(
                    sessionPeriod.IdSeccion);

            if (session == null ||
                session.IsDelete == '1' ||
                session.Activo != '1')
            {
                throw new Exception(
                    "La sección no existe o está inactiva.");
            }

            // 6. Validar que el curso pertenezca al período
            var coursePeriods =
                await _coursePeriodRepository.GetAll();

            var coursePeriodExists = coursePeriods.Any(x =>
                x.IdCurso == session.IdCurso &&
                x.IdPeriodo == period.IdPeriodo &&
                x.IsDelete == '0' &&
                x.Activo == '1');

            if (!coursePeriodExists)
            {
                throw new Exception(
                    "El curso de la sección no está asociado al período seleccionado.");
            }

            // 7. Validar aula
            var classroom =
                await _classroomRepository.GetById(
                    sessionPeriod.IdAula);

            if (classroom == null ||
                classroom.IsDelete == '1' ||
                classroom.Activo != '1')
            {
                throw new Exception(
                    "El aula no existe o está inactiva.");
            }

            // 8. Obtener las secciones asociadas
            // al mismo curso/sección y período.
            var allSessionPeriods =
                await _sessionPeriodRepository.GetAll();

            var sessionPeriodIds = allSessionPeriods
                .Where(x =>
                    x.IdSeccion == session.IdSeccion &&
                    x.IdPeriodo == period.IdPeriodo &&
                    x.IsDelete == '0' &&
                    x.Activo == '1')
                .Select(x => x.IdSessionPeriod)
                .ToHashSet();

            // Asegurar que incluimos el SessionPeriod actual
            sessionPeriodIds.Add(sessionPeriod.IdSessionPeriod);

            // 9. Obtener estudiantes existentes
            var allStudents =
                await _estudentRepository.GetAll();

            // Matrículas académicas no eliminadas del período
            var recordsForPeriod = academicRecords
                .Where(x =>
                    x.IdPeriodo == period.IdPeriodo &&
                    x.IsDelete == '0')
                .ToList();

            // Estudiantes que ya tienen matrícula académica
            // en el período. Su asignación oficial prevalece
            // sobre la asignación inicial de Estudent.
            var studentsWithAcademicRecord = recordsForPeriod
                .Select(x => x.IdEstudiante)
                .ToHashSet();

            // 10. Contar estudiantes de la sección.
            // Primero tomamos asignaciones iniciales que todavía
            // no tienen matrícula académica en este período.
            var sectionStudentIds = allStudents
                .Where(x =>
                    sessionPeriodIds.Contains(x.IdSessionPeriod) &&
                    x.IsDelete == '0' &&
                    x.Activo == '1' &&
                    !studentsWithAcademicRecord.Contains(x.IdEstudiante))
                .Select(x => x.IdEstudiante)
                .ToHashSet();

            // Después agregamos las matrículas académicas vigentes.
            foreach (var record in recordsForPeriod.Where(x =>
                x.Activo == '1' &&
                sessionPeriodIds.Contains(x.IdSessionPeriod)))
            {
                sectionStudentIds.Add(record.IdEstudiante);
            }

            if (sectionStudentIds.Count >= session.CupoCapacidadMaximo)
            {
                throw new Exception(
                    "La sección ha alcanzado su capacidad máxima.");
            }

            // 11. Contar estudiantes del aula.
            var classroomStudentIds = allStudents
                .Where(x =>
                    x.IdSessionPeriod == sessionPeriod.IdSessionPeriod &&
                    x.IsDelete == '0' &&
                    x.Activo == '1' &&
                    !studentsWithAcademicRecord.Contains(x.IdEstudiante))
                .Select(x => x.IdEstudiante)
                .ToHashSet();

            foreach (var record in recordsForPeriod.Where(x =>
                x.Activo == '1' &&
                x.IdSessionPeriod == sessionPeriod.IdSessionPeriod))
            {
                classroomStudentIds.Add(record.IdEstudiante);
            }

            if (classroomStudentIds.Count >= classroom.Capacidad)
            {
                throw new Exception(
                    "El aula ha alcanzado su capacidad máxima.");
            }

            // 12. Crear matrícula académica
            await using var transaction =
                await _context.BeginTransactionAsync();

            try
            {
                var newRecord = new EstudentAcademicPeriod
                {
                    IdEstudiante = student.IdEstudiante,
                    IdPeriodo = period.IdPeriodo,
                    IdSessionPeriod = sessionPeriod.IdSessionPeriod,

                    // El resultado se establecerá
                    // posteriormente en el proceso académico.
                    Resultado = null
                };

                await _studentAcademicPeriodRepository.Add(newRecord);

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return new EstudentAcademicPeriodDto
                {
                    IdStudentAcademicPeriod =
                        newRecord.IdStudentAcademicPeriod,

                    IdEstudiante =
                        newRecord.IdEstudiante,

                    IdPeriodo =
                        newRecord.IdPeriodo,

                    IdSessionPeriod =
                        newRecord.IdSessionPeriod,

                    Resultado =
                        newRecord.Resultado,

                    Activo =
                        newRecord.Activo
                };
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        // CONSULTAR TODOS
        public async Task<List<EstudentAcademicPeriodDto>>
            GetAllStudentAcademicPeriod()
        {
            var records =
                await _studentAcademicPeriodRepository.GetAll();

            return records
                .Where(x => x.IsDelete == '0')
                .Select(x => new EstudentAcademicPeriodDto
                {
                    IdStudentAcademicPeriod =
                        x.IdStudentAcademicPeriod,

                    IdEstudiante =
                        x.IdEstudiante,

                    IdPeriodo =
                        x.IdPeriodo,

                    IdSessionPeriod =
                        x.IdSessionPeriod,

                    Resultado =
                        x.Resultado,

                    Activo =
                        x.Activo
                })
                .ToList();
        }

        // CONSULTAR POR ID
        public async Task<EstudentAcademicPeriodDto>
            GetStudentAcademicPeriodById(int id)
        {
            var record =
                await _studentAcademicPeriodRepository.GetById(id);

            if (record == null ||
                record.IsDelete == '1')
            {
                return null;
            }

            return new EstudentAcademicPeriodDto
            {
                IdStudentAcademicPeriod =
                    record.IdStudentAcademicPeriod,

                IdEstudiante =
                    record.IdEstudiante,

                IdPeriodo =
                    record.IdPeriodo,

                IdSessionPeriod =
                    record.IdSessionPeriod,

                Resultado =
                    record.Resultado,

                Activo =
                    record.Activo
            };
        }

        // CONSULTAR HISTORIAL POR ESTUDIANTE
        public async Task<List<EstudentAcademicPeriodDto>>
            GetStudentAcademicPeriodByStudent(int idEstudiante)
        {
            var records =
                await _studentAcademicPeriodRepository.GetAll();

            return records
                .Where(x =>
                    x.IdEstudiante == idEstudiante &&
                    x.IsDelete == '0')
                .Select(x => new EstudentAcademicPeriodDto
                {
                    IdStudentAcademicPeriod =
                        x.IdStudentAcademicPeriod,

                    IdEstudiante =
                        x.IdEstudiante,

                    IdPeriodo = x.IdPeriodo,

                    IdSessionPeriod = x.IdSessionPeriod,

                    Resultado = x.Resultado,

                    Activo = x.Activo
                })
                .ToList();
        }
    }


}

