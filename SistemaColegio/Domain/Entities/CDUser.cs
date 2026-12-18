using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Domain.Entities
{
    public class CDUser
    {
        [Key]
        public int IdUsuario { get; set; }
        public int IdPersona { get; set; }
        public int IdRol { get; set; }
        public string NombreUsuario { get; set; }
        public string Password { get; set; }
        public char Activo { get; set; } = '1';
        public char IsDelete { get; set; } = '0';
        public bool DebeCambiarPassword { get; set; } = false;

        // Relación con Person
        public Person Persona { get; set; }

        // Relación con Role
        public Role Rol { get; set; }
    }
}
