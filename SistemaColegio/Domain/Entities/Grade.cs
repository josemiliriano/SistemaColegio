using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Domain.Entities
{
    public class Grade
    {
        [Key]
        public int IdNota { get; set; }
        public int IdEstudiante { get; set; }
        public int IdMateria { get; set; }
        public int IdMesAcademico { get; set; }
        public decimal Nota { get; set; }
        public char Activo { get; set; } = '1';
        public char IsDelete { get; set; } = '0';
        public Estudent Estudent { get; set; }
        public Subject Subject { get; set; }
        public AcademicMonth AcademicMonth { get; set; }
    }
}
