using System;
using System.Collections.Generic;
using System.Text;

namespace Application.Nota.DTOs
{
    public class GradeDto
    {
        public int IdNota { get; set; }
        public int IdEstudiante { get; set; }
        public int IdMateria { get; set; }
        public int IdMesAcademico { get; set; }
        public decimal Nota { get; set; }
        public char Activo { get; set; }
    }
}
