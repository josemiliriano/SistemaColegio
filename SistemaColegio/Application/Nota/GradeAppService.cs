using Application.Nota.DTOs;
using Domain.Entities;
using Infraestructure.Repository;
using System;
using System.Collections.Generic;
using System.Text;

namespace Application.Nota
{
    public class GradeAppService : IGradeAppService
    {
        private readonly GeneralRepository<Domain.Entities.Grade> _gradeRepository;
        private readonly GeneralRepository<Estudent> _estudentRepository;
        private readonly GeneralRepository<Subject> _subjectRepository;
        private readonly GeneralRepository<AcademicMonth> _academicMonthRepository;

        public GradeAppService(
            GeneralRepository<Domain.Entities.Grade> gradeRepository,
            GeneralRepository<Estudent> estudentRepository,
            GeneralRepository<Subject> subjectRepository,
            GeneralRepository<AcademicMonth> academicMonthRepository)
        {
            _gradeRepository = gradeRepository;
            _estudentRepository = estudentRepository;
            _subjectRepository = subjectRepository;
            _academicMonthRepository = academicMonthRepository;
        }

        public async Task<GradeDto> AddGrade(GradeDto grade)
        {
            var student = await _estudentRepository.GetFirstOrDefaultInclude(
                x => x.IdEstudiante == grade.IdEstudiante
                     && x.Activo == '1'
                     && x.IsDelete == '0');

            if (student == null)
                throw new Exception("El estudiante no existe o está inactivo.");

            var subject = await _subjectRepository.GetFirstOrDefaultInclude(
                x => x.IdMateria == grade.IdMateria
                     && x.Activo == '1'
                     && x.IsDelete == '0');

            if (subject == null)
                throw new Exception("La materia no existe o está inactiva.");

            var academicMonth = await _academicMonthRepository.GetFirstOrDefaultInclude(
                x => x.IdMesAcademico == grade.IdMesAcademico
                     && x.Activo == '1'
                     && x.IsDelete == '0');

            if (academicMonth == null)
                throw new Exception("El mes académico no existe o está inactivo.");

            ValidateGrade(grade.Nota);

            var existingGrade = await _gradeRepository.GetFirstOrDefaultInclude(
                x => x.IdEstudiante == grade.IdEstudiante
                     && x.IdMateria == grade.IdMateria
                     && x.IdMesAcademico == grade.IdMesAcademico
                     && x.IsDelete == '0');

            if (existingGrade != null)
                throw new Exception(
                    "Ya existe una nota para este estudiante, materia y mes académico.");

            var entity = new Domain.Entities.Grade
            {
                IdEstudiante = grade.IdEstudiante,
                IdMateria = grade.IdMateria,
                IdMesAcademico = grade.IdMesAcademico,
                Nota = grade.Nota,
                Activo = '1',
                IsDelete = '0'
            };

            _gradeRepository.Add(entity);

            return new GradeDto
            {
                IdNota = entity.IdNota,
                IdEstudiante = entity.IdEstudiante,
                IdMateria = entity.IdMateria,
                IdMesAcademico = entity.IdMesAcademico,
                Nota = entity.Nota,
                Activo = entity.Activo
            };
        }

        public async Task<List<GradeDto>> GetAllGrade()
        {
            var grades = await _gradeRepository.GetAll();

            return grades
                .Select(x => new GradeDto
                {
                    IdNota = x.IdNota,
                    IdEstudiante = x.IdEstudiante,
                    IdMateria = x.IdMateria,
                    IdMesAcademico = x.IdMesAcademico,
                    Nota = x.Nota,
                    Activo = x.Activo
                })
                .ToList();
        }

        public async Task<GradeDto> GetGradeById(int id)
        {
            var grade = await _gradeRepository.GetFirstOrDefaultInclude(
                x => x.IdNota == id
                     && x.IsDelete == '0');

            if (grade == null)
                throw new Exception("La nota no existe.");

            return MapToDto(grade);
        }

        public async Task<GradeDto> GetGradeByStudentSubjectMonth(
            int idEstudiante,
            int idMateria,
            int idMesAcademico)
        {
            var grade = await _gradeRepository.GetFirstOrDefaultInclude(
                x => x.IdEstudiante == idEstudiante
                     && x.IdMateria == idMateria
                     && x.IdMesAcademico == idMesAcademico
                     && x.IsDelete == '0');

            if (grade == null)
                throw new Exception(
                    "No existe una nota para el estudiante, materia y mes académico indicados.");

            return MapToDto(grade);
        }

        public async Task<GradeDto> UpdateGrade(GradeDto grade)
        {
            var existingGrade = await _gradeRepository.GetFirstOrDefaultInclude(
                x => x.IdNota == grade.IdNota
                     && x.IsDelete == '0');

            if (existingGrade == null)
                throw new Exception("La nota no existe.");

            ValidateGrade(grade.Nota);

            existingGrade.Nota = grade.Nota;
            existingGrade.Activo = grade.Activo;

            _gradeRepository.Update(existingGrade);

            return MapToDto(existingGrade);
        }

        public async Task<bool> DeleteGrade(int id)
        {
            var grade = await _gradeRepository.GetFirstOrDefaultInclude(
                x => x.IdNota == id
                     && x.IsDelete == '0');

            if (grade == null)
                throw new Exception("La nota no existe.");

            grade.IsDelete = '1';
            grade.Activo = '0';

            _gradeRepository.Update(grade);

            return true;
        }

        public async Task<List<GradeDto>> GetGradeNotDeleted()
        {
            var grades = await _gradeRepository.GetAll();

            return grades
                .Where(x => x.IsDelete == '0')
                .Select(x => new GradeDto
                {
                    IdNota = x.IdNota,
                    IdEstudiante = x.IdEstudiante,
                    IdMateria = x.IdMateria,
                    IdMesAcademico = x.IdMesAcademico,
                    Nota = x.Nota,
                    Activo = x.Activo
                })
                .ToList();
        }

        private static void ValidateGrade(decimal nota)
        {
            if (nota < 0)
                throw new Exception(
                    "La nota no puede ser menor que 0.");

            if (nota > 100)
                throw new Exception(
                    "La nota no puede superar los 100 puntos.");
        }

        private static GradeDto MapToDto(Domain.Entities.Grade grade)
        {
            return new GradeDto
            {
                IdNota = grade.IdNota,
                IdEstudiante = grade.IdEstudiante,
                IdMateria = grade.IdMateria,
                IdMesAcademico = grade.IdMesAcademico,
                Nota = grade.Nota,
                Activo = grade.Activo
            };
        }
    }
}
