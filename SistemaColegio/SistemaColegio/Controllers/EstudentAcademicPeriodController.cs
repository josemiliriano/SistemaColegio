using Application.PeriodoAcademicoEstudiante;
using Application.PeriodoAcademicoEstudiante.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SistemaColegio.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Administrador")]
    public class EstudentAcademicPeriodController : ControllerBase
    {
        private readonly IEstudentAcademicPeriodAppService _EstudentAcademicPeriodAppService;

        public EstudentAcademicPeriodController(IEstudentAcademicPeriodAppService EstudentAcademicPeriodAppService)
        {
            _EstudentAcademicPeriodAppService = EstudentAcademicPeriodAppService;
                
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result =
                await _EstudentAcademicPeriodAppService
                    .GetAllStudentAcademicPeriod();

            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result =
                await _EstudentAcademicPeriodAppService
                    .GetStudentAcademicPeriodById(id);

            if (result == null)
            {
                return NotFound(new
                {
                    mensaje = "El historial académico no existe."
                });
            }

            return Ok(result);
        }

        [HttpGet("Estudent/{idEstudiante}")]
        public async Task<IActionResult> GetByStudent(
            int idEstudiante)
        {
            var result = await _EstudentAcademicPeriodAppService.GetStudentAcademicPeriodByStudent(idEstudiante);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> AddStudentAcademicPeriod([FromBody] EstudentAcademicPeriodDto studentAcademicPeriod)
        {
            try
            {
                var result = await _EstudentAcademicPeriodAppService.AddStudentAcademicPeriod(studentAcademicPeriod);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }
    }
}
