using Application.Nota;
using Application.Nota.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SistemaColegio.Controllers
{
    namespace SistemaColegio.Controllers
    {
        [ApiController]
        [Route("api/[controller]")]
        [Authorize(Roles = "Administrador,Profesor")]
        public class GradeController : ControllerBase
        {
            private readonly IGradeAppService _gradeAppService;

            public GradeController(IGradeAppService gradeAppService)
            {
                _gradeAppService = gradeAppService;
            }

            [HttpGet]
            public async Task<ActionResult<List<GradeDto>>> GetAll()
            {
                var grades = await _gradeAppService.GetAllGrade();

                return Ok(grades);
            }

            [HttpGet("{id}")]
            public async Task<ActionResult<GradeDto>> GetById(int id)
            {
                var grade = await _gradeAppService.GetGradeById(id);

                if (grade == null)
                    return NotFound("La nota no existe.");

                return Ok(grade);
            }

            [HttpGet("student/{idEstudiante}/subject/{idMateria}/month/{idMesAcademico}")]
            public async Task<ActionResult<GradeDto>> GetByStudentSubjectMonth(
                int idEstudiante,
                int idMateria,
                int idMesAcademico)
            {
                var grade = await _gradeAppService.GetGradeByStudentSubjectMonth(
                    idEstudiante,
                    idMateria,
                    idMesAcademico);

                if (grade == null)
                    return NotFound("La nota no existe.");

                return Ok(grade);
            }

            [HttpPost]
            public async Task<ActionResult<GradeDto>> Add(GradeDto grade)
            {
                var result = await _gradeAppService.AddGrade(grade);

                return Ok(result);
            }

            [HttpPut]
            public async Task<ActionResult<GradeDto>> Update(GradeDto grade)
            {
                var result = await _gradeAppService.UpdateGrade(grade);

                if (result == null)
                    return NotFound("La nota no existe.");

                return Ok(result);
            }

            [HttpDelete("{id}")]
            public async Task<ActionResult<bool>> Delete(int id)
            {
                var result = await _gradeAppService.DeleteGrade(id);

                if (!result)
                    return NotFound("La nota no existe.");

                return Ok(result);
            }

            [HttpGet("not-deleted")]
            public async Task<ActionResult<List<GradeDto>>> GetNotDeleted()
            {
                var grades = await _gradeAppService.GetGradeNotDeleted();

                return Ok(grades);
            }
        }
    }
}
