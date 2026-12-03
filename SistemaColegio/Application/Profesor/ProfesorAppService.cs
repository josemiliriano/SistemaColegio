using Application.Profesor.DTOs;
using Domain.Entities;
using Infraestructure.Data;
using Infraestructure.Repository;

namespace Application.Profesor
{
    public class ProfessorAppService : IProfesorAppService
    {
        private readonly GeneralRepository<Professor> _professorRepository;
        private readonly GeneralRepository<Person> _personRepository;
        private readonly GeneralRepository<CDUser> _userRepository;
        private readonly GeneralRepository<Role> _roleRepository;
        private readonly MyDataContext _context;

        public ProfessorAppService(
            GeneralRepository<Professor> professorRepository,
            GeneralRepository<Person> personRepository,
            GeneralRepository<CDUser> userRepository,
            GeneralRepository<Role> roleRepository,
            MyDataContext context)
        {
            _professorRepository = professorRepository;
            _personRepository = personRepository;
            _userRepository = userRepository;
            _roleRepository = roleRepository;
            _context = context;
        }

        public async Task<ProfesorDto> AddProfessor(
            CreateProfesorDto professor)
        {
            var professors = await _professorRepository.GetAll();

            var cedulaExists = professors.Any(p =>
                p.Cedula == professor.Cedula &&
                p.IsDelete == '0');

            if (cedulaExists)
            {
                throw new Exception(
                    "La cédula ya está registrada.");
            }

            var users = await _userRepository.GetAll();

            var userExists = users.Any(u =>
                u.NombreUsuario == professor.NombreUsuario &&
                u.IsDelete == '0');

            if (userExists)
            {
                throw new Exception(
                    "El nombre de usuario ya existe.");
            }

            var roles = await _roleRepository.GetAll();

            var role = roles.FirstOrDefault(r =>
                r.NombreRol == "Profesor" &&
                r.IsDelete == '0' &&
                r.Activo == '1');

            if (role == null)
            {
                throw new Exception(
                    "No existe el rol Profesor activo.");
            }

            await using var transaction =
                await _context.BeginTransactionAsync();

            try
            {
                var person = new Person
                {
                    Nombres = professor.Nombres,
                    Apellidos = professor.Apellidos,
                    FechaNacimiento = professor.FechaNacimiento,
                    Telefono = professor.Telefono,
                    Direccion = professor.Direccion,
                    Correo = professor.Correo
                };

                await _personRepository.Add(person);

                var newProfessor = new Professor
                {
                    Persona = person,
                    Cedula = professor.Cedula,
                    Especialidad = professor.Especialidad                    
                };

                await _professorRepository.Add(newProfessor);

                var newUser = new CDUser
                {
                    Persona = person,
                    IdRol = role.IdRol,
                    NombreUsuario = professor.NombreUsuario,
                    Password = BCrypt.Net.BCrypt.HashPassword(professor.Password)
                   
                };

                await _userRepository.Add(newUser);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return new ProfesorDto
                {
                    IdProfesor = newProfessor.IdProfesor,
                    Nombres = person.Nombres,
                    Apellidos = person.Apellidos,
                    FechaNacimiento = person.FechaNacimiento,
                    Telefono = person.Telefono,
                    Direccion = person.Direccion,
                    Correo = person.Correo,
                    Cedula = newProfessor.Cedula,
                    Especialidad = newProfessor.Especialidad,
                    Activo = newProfessor.Activo,
                    NombreUsuario = newUser.NombreUsuario
                };
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<List<ProfesorDto>> GetAllProfessor()
        {
            var professors = await _professorRepository.GetAllInclude(
                p => p.Persona);

            var users = await _userRepository.GetAll();

            return professors
                .Where(p => p.IsDelete == '0')
                .Select(p =>
                {
                    var user = users.FirstOrDefault(u =>
                        u.IdPersona == p.IdPersona &&
                        u.IsDelete == '0');

                    return new ProfesorDto
                    {
                        IdProfesor = p.IdProfesor,
                        Nombres = p.Persona.Nombres,
                        Apellidos = p.Persona.Apellidos,
                        FechaNacimiento = p.Persona.FechaNacimiento,
                        Telefono = p.Persona.Telefono,
                        Direccion = p.Persona.Direccion,
                        Correo = p.Persona.Correo,
                        Cedula = p.Cedula,
                        Especialidad = p.Especialidad,
                        Activo = p.Activo,
                        NombreUsuario = user?.NombreUsuario
                    };
                })
                .ToList();
        }

        public async Task<ProfesorDto> GetProfessorById(int idProfesor)
        {
            var professors = await _professorRepository.GetAllInclude(
                p => p.Persona);

            var professor = professors.FirstOrDefault(p =>
                p.IdProfesor == idProfesor &&
                p.IsDelete == '0');

            if (professor == null)
            {
                return null;
            }

            var users = await _userRepository.GetAll();

            var user = users.FirstOrDefault(u =>
                u.IdPersona == professor.IdPersona &&
                u.IsDelete == '0');

            return new ProfesorDto
            {
                IdProfesor = professor.IdProfesor,
                Nombres = professor.Persona.Nombres,
                Apellidos = professor.Persona.Apellidos,
                FechaNacimiento = professor.Persona.FechaNacimiento,
                Telefono = professor.Persona.Telefono,
                Direccion = professor.Persona.Direccion,
                Correo = professor.Persona.Correo,
                Cedula = professor.Cedula,
                Especialidad = professor.Especialidad,
                Activo = professor.Activo,
                NombreUsuario = user?.NombreUsuario
            };
        }

        public async Task<ProfesorDto> UpdateProfessor(
            int idProfesor,
            ProfesorDto professor)
        {
            var professors = await _professorRepository.GetAllInclude(
                p => p.Persona);

            var existingProfessor = professors.FirstOrDefault(p =>
                p.IdProfesor == idProfesor &&
                p.IsDelete == '0');

            if (existingProfessor == null)
            {
                return null;
            }

            var cedulaExists = professors.Any(p =>
                p.IdProfesor != idProfesor &&
                p.Cedula == professor.Cedula &&
                p.IsDelete == '0');

            if (cedulaExists)
            {
                throw new Exception(
                    "La cédula ya está registrada.");
            }

            await using var transaction =
                await _context.BeginTransactionAsync();

            try
            {
                existingProfessor.Persona.Nombres =
                    professor.Nombres;

                existingProfessor.Persona.Apellidos =
                    professor.Apellidos;

                existingProfessor.Persona.FechaNacimiento =
                    professor.FechaNacimiento;

                existingProfessor.Persona.Telefono =
                    professor.Telefono;

                existingProfessor.Persona.Direccion = professor.Direccion;
                existingProfessor.Persona.Correo = professor.Correo;
                existingProfessor.Cedula = professor.Cedula;
                existingProfessor.Especialidad = professor.Especialidad;
                existingProfessor.Activo = professor.Activo;

                await _personRepository.Update(existingProfessor.Persona);

                await _professorRepository.Update(existingProfessor);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                var users = await _userRepository.GetAll();

                var user = users.FirstOrDefault(u =>
                    u.IdPersona == existingProfessor.IdPersona &&
                    u.IsDelete == '0');

                return new ProfesorDto
                {
                    IdProfesor = existingProfessor.IdProfesor,
                    Nombres = existingProfessor.Persona.Nombres,
                    Apellidos = existingProfessor.Persona.Apellidos,
                    FechaNacimiento =
                        existingProfessor.Persona.FechaNacimiento,
                    Telefono = existingProfessor.Persona.Telefono,
                    Direccion = existingProfessor.Persona.Direccion,
                    Correo = existingProfessor.Persona.Correo,
                    Cedula = existingProfessor.Cedula,
                    Especialidad = existingProfessor.Especialidad,
                    Activo = existingProfessor.Activo,
                    NombreUsuario = user?.NombreUsuario
                };
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<ProfesorDto> DeleteProfessor(int idProfesor)
        {
            var professor = await _professorRepository.GetById(idProfesor);

            if (professor == null || professor.IsDelete == '1')
            {
                return null;
            }

            await using var transaction =
                await _context.BeginTransactionAsync();

            try
            {
                // 1. Borrado lógico del profesor
                professor.IsDelete = '1';
                professor.Activo = '0';

                await _professorRepository.Update(professor);

                // 2. Buscar y eliminar lógicamente el usuario asociado
                var users = await _userRepository.GetAll();

                var user = users.FirstOrDefault(u =>
                    u.IdPersona == professor.IdPersona &&
                    u.IsDelete == '0');

                if (user != null)
                {
                    user.IsDelete = '1';
                    user.Activo = '0';

                    await _userRepository.Update(user);
                }

                // 3. Buscar y eliminar lógicamente los datos personales
                var person = await _personRepository.GetById(professor.IdPersona);

                if (person != null && person.IsDelete == '0')
                {
                    person.IsDelete = '1';
                    person.Activo = '0';

                    await _personRepository.Update(person);
                }

                // 4. Guardar y confirmar la transacción
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                // 5. Devolver el resultado
                return new ProfesorDto
                {
                    IdProfesor = professor.IdProfesor,
                    Cedula = professor.Cedula,
                    Especialidad = professor.Especialidad,
                    Activo = professor.Activo,
                    NombreUsuario = user?.NombreUsuario
                };
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<List<ProfesorDto>> GetProfessorNotDeleted()
        {
            return await GetAllProfessor();
        }
    }
}
