using Application.Nota.DTOs;
using System;
using System.Collections.Generic;
using System.Text;

namespace Application.Nota
{
    public interface IGradeAppService
    {
        Task<GradeDto> AddGrade(GradeDto grade);
        Task<List<GradeDto>> GetAllGrade();
        Task<GradeDto> GetGradeById(int id);
        Task<GradeDto> GetGradeByStudentSubjectMonth(int idEstudiante, int idMateria, int idMesAcademico);
        Task<GradeDto> UpdateGrade(GradeDto grade);
        Task<bool> DeleteGrade(int id);
        Task<List<GradeDto>> GetGradeNotDeleted();
    }
}
