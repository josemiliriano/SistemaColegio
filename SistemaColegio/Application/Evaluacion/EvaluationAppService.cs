using Application.Evaluacion.DTOs;
using Domain.Entities;
using Infraestructure.Data;
using Infraestructure.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Application.Evaluation
{
    public class EvaluationAppService : IEvaluationAppService
    {
        private readonly GeneralRepository<Domain.Entities.Evaluation> _evaluationRepository;
        private readonly GeneralRepository<Estudent> _estudentRepository;
        private readonly GeneralRepository<TeachingAssignment> _teachingAssignmentRepository;
        private readonly GeneralRepository<ProfessorSubject> _professorSubjectRepository;
        private readonly GeneralRepository<Domain.Entities.Grade> _gradeRepository;
        private readonly GeneralRepository<SubPeriod> _subPeriodRepository;
        private readonly GeneralRepository<AcademicMonth> _academicMonthRepository;
        private readonly GeneralRepository<AcademicSubPeriod> _academicSubPeriodRepository;
        private readonly MyDataContext _context;

        public EvaluationAppService(
            GeneralRepository<Domain.Entities.Evaluation> evaluationRepository,
            GeneralRepository<Estudent> estudentRepository,
            GeneralRepository<TeachingAssignment> teachingAssignmentRepository,
            GeneralRepository<ProfessorSubject> professorSubjectRepository,
            GeneralRepository<Domain.Entities.Grade> gradeRepository,
            GeneralRepository<SubPeriod> subPeriodRepository,
            GeneralRepository<AcademicMonth> academicMonthRepository,
            GeneralRepository<AcademicSubPeriod> academicSubPeriodRepository,
            MyDataContext context)
        {
            _evaluationRepository = evaluationRepository;
            _estudentRepository = estudentRepository;
            _teachingAssignmentRepository = teachingAssignmentRepository;
            _professorSubjectRepository = professorSubjectRepository;
            _gradeRepository = gradeRepository;
            _subPeriodRepository = subPeriodRepository;
            _academicMonthRepository = academicMonthRepository;
            _academicSubPeriodRepository = academicSubPeriodRepository;
            _context = context;
        }

        public async Task<EvaluationDto> AddEvaluation(EvaluationDto evaluation)
        {
            var student =
                await _estudentRepository.GetById(
                    evaluation.IdEstudiante);

            if (student == null ||
                student.IsDelete == '1' ||
                student.Activo != '1')
            {
                throw new Exception("El estudiante no existe o está inactivo.");
            }

            var teachingAssignment =
                await _teachingAssignmentRepository.GetById(
                    evaluation.IdAsignacionDocente);

            if (teachingAssignment == null ||
                teachingAssignment.IsDelete == '1' ||
                teachingAssignment.Activo != '1')
            {
                throw new Exception(
                    "La asignación docente no existe o está inactiva.");
            }

            var academicMonth =
                await _academicMonthRepository
                    .GetFirstOrDefaultInclude(
                        x => x.IdMes == evaluation.IdMes &&
                             x.IsDelete == '0' &&
                             x.Activo == '1');

            if (academicMonth == null)
            {
                throw new Exception(
                    "El mes académico no está configurado para este período.");
            }

            var academicSubPeriod =
                await _academicSubPeriodRepository.GetById(
                    academicMonth.IdSubPeriodoAcademico);

            if (academicSubPeriod == null ||
                academicSubPeriod.IsDelete == '1' ||
                academicSubPeriod.Activo != '1')
            {
                throw new Exception(
                    "La configuración del subperíodo académico " +
                    "no existe o está inactiva.");
            }

            var subPeriod =
                await _subPeriodRepository.GetById(
                    academicSubPeriod.IdSubPeriodo);

            if (subPeriod == null ||
                subPeriod.IsDelete == '1' ||
                subPeriod.Activo != '1')
            {
                throw new Exception(
                    "El subperíodo no existe o está inactivo.");
            }

            ValidateEvaluationValues(evaluation);

            var newEvaluation = new Domain.Entities.Evaluation
            {
                IdEstudiante =
                    evaluation.IdEstudiante,

                IdAsignacionDocente =
                    evaluation.IdAsignacionDocente,

                IdMes =
                    evaluation.IdMes,

                Asistencia =
                    evaluation.Asistencia,

                Tarea =
                    evaluation.Tarea,

                Cuaderno =
                    evaluation.Cuaderno,

                Participacion =
                    evaluation.Participacion,

                Proyecto =
                    evaluation.Proyecto,

                Exposicion =
                    evaluation.Exposicion,

                Examen =
                    evaluation.Examen,

                Activo = '1',

                IsDelete = '0'
            };

            await _evaluationRepository.Add(newEvaluation);

            await UpdateGradeFromEvaluation(
                evaluation,
                academicMonth);

            await _context.SaveChangesAsync();

            return new EvaluationDto
            {
                IdEvaluacion =
                    newEvaluation.IdEvaluacion,

                IdEstudiante =
                    newEvaluation.IdEstudiante,

                IdAsignacionDocente =
                    newEvaluation.IdAsignacionDocente,

                IdMes =
                    newEvaluation.IdMes,

                Asistencia =
                    newEvaluation.Asistencia,

                Tarea =
                    newEvaluation.Tarea,

                Cuaderno =
                    newEvaluation.Cuaderno,

                Participacion =
                    newEvaluation.Participacion,

                Proyecto =
                    newEvaluation.Proyecto,

                Exposicion =
                    newEvaluation.Exposicion,

                Examen =
                    newEvaluation.Examen,

                Activo =
                    newEvaluation.Activo
            };
        }

        public async Task<List<EvaluationDto>> GetAllEvaluation()
        {
            var evaluations =
                await _evaluationRepository.GetAll();

            return evaluations
                .Where(x => x.IsDelete == '0')
                .Select(x => new EvaluationDto
                {
                    IdEvaluacion =
                        x.IdEvaluacion,

                    IdEstudiante =
                        x.IdEstudiante,

                    IdAsignacionDocente =
                        x.IdAsignacionDocente,

                    IdMes =
                        x.IdMes,

                    Asistencia =
                        x.Asistencia,

                    Tarea =
                        x.Tarea,

                    Cuaderno =
                        x.Cuaderno,

                    Participacion =
                        x.Participacion,

                    Proyecto =
                        x.Proyecto,

                    Exposicion =
                        x.Exposicion,

                    Examen =
                        x.Examen,

                    Activo =
                        x.Activo
                })
                .ToList();
        }

        public async Task<EvaluationDto> GetEvaluationById(int id)
        {
            var evaluation =
                await _evaluationRepository.GetById(id);

            if (evaluation == null ||
                evaluation.IsDelete == '1')
            {
                return null;
            }

            return new EvaluationDto
            {
                IdEvaluacion =
                    evaluation.IdEvaluacion,

                IdEstudiante =
                    evaluation.IdEstudiante,

                IdAsignacionDocente =
                    evaluation.IdAsignacionDocente,

                IdMes =
                    evaluation.IdMes,

                Asistencia =
                    evaluation.Asistencia,

                Tarea =
                    evaluation.Tarea,

                Cuaderno =
                    evaluation.Cuaderno,

                Participacion =
                    evaluation.Participacion,

                Proyecto =
                    evaluation.Proyecto,

                Exposicion =
                    evaluation.Exposicion,

                Examen =
                    evaluation.Examen,

                Activo =
                    evaluation.Activo
            };
        }

        public async Task<EvaluationDto> UpdateEvaluation(
            EvaluationDto evaluation)
        {
            var existingEvaluation =
                await _evaluationRepository
                    .GetById(
                        evaluation.IdEvaluacion);

            if (existingEvaluation == null ||
                existingEvaluation.IsDelete == '1')
            {
                return null;
            }

            var student =
                await _estudentRepository.GetById(
                    evaluation.IdEstudiante);

            if (student == null ||
                student.IsDelete == '1' ||
                student.Activo != '1')
            {
                throw new Exception(
                    "El estudiante no existe o está inactivo.");
            }

            var teachingAssignment =
                await _teachingAssignmentRepository.GetById(
                    evaluation.IdAsignacionDocente);

            if (teachingAssignment == null ||
                teachingAssignment.IsDelete == '1' ||
                teachingAssignment.Activo != '1')
            {
                throw new Exception(
                    "La asignación docente no existe o está inactiva.");
            }

            var academicMonth =
                await _academicMonthRepository
                    .GetFirstOrDefaultInclude(
                        x => x.IdMes == evaluation.IdMes &&
                             x.IsDelete == '0' &&
                             x.Activo == '1');

            if (academicMonth == null)
            {
                throw new Exception(
                    "El mes académico no está configurado para este período.");
            }

            var academicSubPeriod =
                await _academicSubPeriodRepository.GetById(
                    academicMonth.IdSubPeriodoAcademico);

            if (academicSubPeriod == null ||
                academicSubPeriod.IsDelete == '1' ||
                academicSubPeriod.Activo != '1')
            {
                throw new Exception(
                    "La configuración del subperíodo académico " +
                    "no existe o está inactiva.");
            }

            var subPeriod =
                await _subPeriodRepository.GetById(
                    academicSubPeriod.IdSubPeriodo);

            if (subPeriod == null ||
                subPeriod.IsDelete == '1' ||
                subPeriod.Activo != '1')
            {
                throw new Exception(
                    "El subperíodo no existe o está inactivo.");
            }

            ValidateEvaluationValues(evaluation);

            existingEvaluation.IdEstudiante =
                evaluation.IdEstudiante;

            existingEvaluation.IdAsignacionDocente =
                evaluation.IdAsignacionDocente;

            existingEvaluation.IdMes =
                evaluation.IdMes;

            existingEvaluation.Asistencia =
                evaluation.Asistencia;

            existingEvaluation.Tarea =
                evaluation.Tarea;

            existingEvaluation.Cuaderno =
                evaluation.Cuaderno;

            existingEvaluation.Participacion =
                evaluation.Participacion;

            existingEvaluation.Proyecto =
                evaluation.Proyecto;

            existingEvaluation.Exposicion =
                evaluation.Exposicion;

            existingEvaluation.Examen =
                evaluation.Examen;

            existingEvaluation.Activo =
                evaluation.Activo;

            await _evaluationRepository
                .Update(existingEvaluation);

            await UpdateGradeFromEvaluation(
                evaluation,
                academicMonth);

            await _context.SaveChangesAsync();

            return new EvaluationDto
            {
                IdEvaluacion =
                    existingEvaluation.IdEvaluacion,

                IdEstudiante =
                    existingEvaluation.IdEstudiante,

                IdAsignacionDocente =
                    existingEvaluation.IdAsignacionDocente,

                IdMes =
                    existingEvaluation.IdMes,

                Asistencia =
                    existingEvaluation.Asistencia,

                Tarea =
                    existingEvaluation.Tarea,

                Cuaderno =
                    existingEvaluation.Cuaderno,

                Participacion =
                    existingEvaluation.Participacion,

                Proyecto =
                    existingEvaluation.Proyecto,

                Exposicion =
                    existingEvaluation.Exposicion,

                Examen =
                    existingEvaluation.Examen,

                Activo =
                    existingEvaluation.Activo
            };
        }

        public async Task<EvaluationDto> DeleteEvaluation(
            EvaluationDto evaluation)
        {
            var existingEvaluation =
                await _evaluationRepository
                    .GetById(
                        evaluation.IdEvaluacion);

            if (existingEvaluation == null ||
                existingEvaluation.IsDelete == '1')
            {
                return null;
            }

            existingEvaluation.IsDelete = '1';
            existingEvaluation.Activo = '0';

            await _evaluationRepository
                .Update(existingEvaluation);

            await _context.SaveChangesAsync();

            return new EvaluationDto
            {
                IdEvaluacion =
                    existingEvaluation.IdEvaluacion,

                IdEstudiante =
                    existingEvaluation.IdEstudiante,

                IdAsignacionDocente =
                    existingEvaluation.IdAsignacionDocente,

                IdMes =
                    existingEvaluation.IdMes,

                Asistencia =
                    existingEvaluation.Asistencia,

                Tarea =
                    existingEvaluation.Tarea,

                Cuaderno =
                    existingEvaluation.Cuaderno,

                Participacion =
                    existingEvaluation.Participacion,

                Proyecto =
                    existingEvaluation.Proyecto,

                Exposicion =
                    existingEvaluation.Exposicion,

                Examen =
                    existingEvaluation.Examen,

                Activo =
                    existingEvaluation.Activo
            };
        }

        public async Task<List<EvaluationDto>>
            GetEvaluationNotDeleted()
        {
            return await GetAllEvaluation();
        }

        private async Task UpdateGradeFromEvaluation(
            EvaluationDto evaluation,
            AcademicMonth academicMonth)
        {
            var teachingAssignment =
                await _teachingAssignmentRepository.GetById(
                    evaluation.IdAsignacionDocente);

            if (teachingAssignment == null)
            {
                throw new Exception(
                    "La asignación docente no existe.");
            }

            var professorSubject =
                await _professorSubjectRepository.GetById(
                    teachingAssignment.IdProfesorMateria);

            if (professorSubject == null ||
                professorSubject.IsDelete == '1' ||
                professorSubject.Activo != '1')
            {
                throw new Exception(
                    "La relación entre el profesor y la materia " +
                    "no existe o está inactiva.");
            }

            decimal total =
                evaluation.Asistencia +
                evaluation.Tarea +
                evaluation.Cuaderno +
                evaluation.Participacion +
                evaluation.Proyecto +
                evaluation.Exposicion +
                evaluation.Examen;

            var existingGrade =
                await _gradeRepository
                    .GetFirstOrDefaultInclude(
                        x => x.IdEstudiante ==
                             evaluation.IdEstudiante &&

                             x.IdMateria ==
                             professorSubject.IdMateria &&

                             x.IdMesAcademico ==
                             academicMonth.IdMesAcademico &&

                             x.IsDelete == '0');

            if (existingGrade == null)
            {
                var newGrade =
                    new Domain.Entities.Grade
                    {
                        IdEstudiante =
                            evaluation.IdEstudiante,

                        IdMateria =
                            professorSubject.IdMateria,

                        IdMesAcademico =
                            academicMonth.IdMesAcademico,

                        Nota =
                            total,

                        Activo = '1',

                        IsDelete = '0'
                    };

                await _gradeRepository.Add(newGrade);
            }
            else
            {
                existingGrade.Nota =
                    total;

                existingGrade.Activo =
                    '1';

                await _gradeRepository
                    .Update(existingGrade);
            }
        }

        private void ValidateEvaluationValues(
            EvaluationDto evaluation)
        {
            if (evaluation.Asistencia < 0 ||
                evaluation.Asistencia > 10)
            {
                throw new Exception(
                    "La asistencia debe estar entre 0 y 10.");
            }

            if (evaluation.Tarea < 0 ||
                evaluation.Tarea > 10)
            {
                throw new Exception(
                    "La tarea debe estar entre 0 y 10.");
            }

            if (evaluation.Cuaderno < 0 ||
                evaluation.Cuaderno > 10)
            {
                throw new Exception(
                    "El cuaderno debe estar entre 0 y 10.");
            }

            if (evaluation.Participacion < 0 ||
                evaluation.Participacion > 10)
            {
                throw new Exception(
                    "La participación debe estar entre 0 y 10.");
            }

            if (evaluation.Proyecto < 0 ||
                evaluation.Proyecto > 20)
            {
                throw new Exception(
                    "El proyecto debe estar entre 0 y 20.");
            }

            if (evaluation.Exposicion < 0 ||
                evaluation.Exposicion > 20)
            {
                throw new Exception(
                    "La exposición debe estar entre 0 y 20.");
            }

            if (evaluation.Examen < 0 ||
                evaluation.Examen > 20)
            {
                throw new Exception(
                    "El examen debe estar entre 0 y 20.");
            }

            decimal total =
                evaluation.Asistencia +
                evaluation.Tarea +
                evaluation.Cuaderno +
                evaluation.Participacion +
                evaluation.Proyecto +
                evaluation.Exposicion +
                evaluation.Examen;

            if (total > 100)
            {
                throw new Exception(
                    "La suma total de la evaluación " +
                    "no puede superar los 100 puntos.");
            }
        }
    }
}