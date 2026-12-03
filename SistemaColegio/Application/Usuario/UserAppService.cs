using Application.Usuario;
using Application.Usuario.DTOs;
using Domain.Entities;
using Infraestructure.Data;
using Infraestructure.Repository;
using System.Linq;

public class UserAppService : IUserAppService
{
    private readonly GeneralRepository<CDUser> _userRepository;
    private readonly GeneralRepository<Person> _personRepository;
    private readonly GeneralRepository<Role> _roleRepository;
    private readonly MyDataContext _context;

    public UserAppService(
        GeneralRepository<CDUser> userRepository,
        GeneralRepository<Person> personRepository,
        GeneralRepository<Role> roleRepository,
        MyDataContext context)
    {
        _userRepository = userRepository;
        _personRepository = personRepository;
        _roleRepository = roleRepository;
        _context = context;
    }

    // ============================================================
    // CREAR USUARIO
    // ============================================================

    public async Task<UserDto> AddUser(CreateUserDto user)
    {
        var role = await _roleRepository.GetById(user.IdRol);

        if (role == null ||
            role.IsDelete == '1' ||
            role.Activo == '0')
        {
            throw new Exception(
                "El rol seleccionado no existe o no está activo.");
        }

        var usuarioExistente =
            await _userRepository.GetFirstOrDefaultInclude(
                u => u.NombreUsuario == user.NombreUsuario &&
                     u.IsDelete == '0',
                u => u.Persona,
                u => u.Rol);

        if (usuarioExistente != null)
        {
            throw new Exception(
                "El nombre de usuario ya está registrado.");
        }

        var person = new Person
        {
            Nombres = user.Nombres,
            Apellidos = user.Apellidos,
            FechaNacimiento = user.FechaNacimiento,
            Telefono = user.Telefono,
            Direccion = user.Direccion,
            Correo = user.Correo,
            Activo = '1',
            IsDelete = '0'
        };

        await _personRepository.Add(person);

        await _context.SaveChangesAsync();

        var newUser = new CDUser
        {
            IdPersona = person.IdPersona,
            IdRol = role.IdRol,
            NombreUsuario = user.NombreUsuario,
            Password = BCrypt.Net.BCrypt.HashPassword(
                user.Password),
            Activo = '1',
            IsDelete = '0'
        };

        await _userRepository.Add(newUser);

        await _context.SaveChangesAsync();

        return new UserDto
        {
            IdUsuario = newUser.IdUsuario,
            IdRol = newUser.IdRol,
            Nombres = person.Nombres,
            Apellidos = person.Apellidos,
            FechaNacimiento = person.FechaNacimiento,
            Telefono = person.Telefono,
            Direccion = person.Direccion,
            Correo = person.Correo,
            NombreUsuario = newUser.NombreUsuario,
            Activo = newUser.Activo,
            NombreRol = role.NombreRol
        };
    }

    // ============================================================
    // OBTENER TODOS LOS USUARIOS
    // ============================================================

    public async Task<List<UserDto>> GetAllUser()
    {
        var users = await _userRepository.GetAllInclude(
            u => u.Persona,
            u => u.Rol);

        return users
            .Where(u => u.IsDelete == '0')
            .Select(u => new UserDto
            {
                IdUsuario = u.IdUsuario,
                IdRol = u.IdRol,
                Nombres = u.Persona.Nombres,
                Apellidos = u.Persona.Apellidos,
                FechaNacimiento =
                    u.Persona.FechaNacimiento,
                Telefono = u.Persona.Telefono,
                Direccion = u.Persona.Direccion,
                Correo = u.Persona.Correo,
                NombreUsuario = u.NombreUsuario,
                Activo = u.Activo,
                NombreRol = u.Rol.NombreRol
            })
            .ToList();
    }

    // ============================================================
    // OBTENER USUARIO POR IDUSUARIO
    // ============================================================

    public async Task<UserDto> GetUserById(int idUsuario)
    {
        var user =
            await _userRepository.GetFirstOrDefaultInclude(
                u => u.IdUsuario == idUsuario &&
                     u.IsDelete == '0',
                u => u.Persona,
                u => u.Rol);

        if (user == null)
        {
            return null;
        }

        return new UserDto
        {
            IdUsuario = user.IdUsuario,
            IdRol = user.IdRol,
            Nombres = user.Persona.Nombres,
            Apellidos = user.Persona.Apellidos,
            FechaNacimiento =
                user.Persona.FechaNacimiento,
            Telefono = user.Persona.Telefono,
            Direccion = user.Persona.Direccion,
            Correo = user.Persona.Correo,
            NombreUsuario = user.NombreUsuario,
            Activo = user.Activo,
            NombreRol = user.Rol.NombreRol
        };
    }

    // ============================================================
    // ACTUALIZAR USUARIO POR IDUSUARIO
    // ============================================================

    public async Task<UserDto> UpdateUser(
        int idUsuario,
        UserDto user)
    {
        var existingUser =
            await _userRepository.GetFirstOrDefaultInclude(
                u => u.IdUsuario == idUsuario &&
                     u.IsDelete == '0',
                u => u.Persona,
                u => u.Rol);

        if (existingUser == null)
        {
            return null;
        }

        var role =
            await _roleRepository.GetById(user.IdRol);

        if (role == null ||
            role.IsDelete == '1' ||
            role.Activo == '0')
        {
            throw new Exception(
                "El rol seleccionado no existe o no está activo.");
        }

        var usuarioExistente =
            await _userRepository.GetFirstOrDefaultInclude(
                u => u.NombreUsuario == user.NombreUsuario &&
                     u.IdUsuario != existingUser.IdUsuario &&
                     u.IsDelete == '0',
                u => u.Persona,
                u => u.Rol);

        if (usuarioExistente != null)
        {
            throw new Exception(
                "El nombre de usuario ya está registrado.");
        }

        existingUser.Persona.Nombres =
            user.Nombres;

        existingUser.Persona.Apellidos =
            user.Apellidos;

        existingUser.Persona.FechaNacimiento =
            user.FechaNacimiento;

        existingUser.Persona.Telefono =
            user.Telefono;

        existingUser.Persona.Direccion =
            user.Direccion;

        existingUser.Persona.Correo =
            user.Correo;

        existingUser.NombreUsuario =
            user.NombreUsuario;

        existingUser.IdRol =
            user.IdRol;

        existingUser.Activo =
            user.Activo;

        await _personRepository.Update(
            existingUser.Persona);

        await _userRepository.Update(
            existingUser);

        await _context.SaveChangesAsync();

        return new UserDto
        {
            IdUsuario = existingUser.IdUsuario,
            IdRol = existingUser.IdRol,
            Nombres = existingUser.Persona.Nombres,
            Apellidos = existingUser.Persona.Apellidos,
            FechaNacimiento =
                existingUser.Persona.FechaNacimiento,
            Telefono = existingUser.Persona.Telefono,
            Direccion = existingUser.Persona.Direccion,
            Correo = existingUser.Persona.Correo,
            NombreUsuario =
                existingUser.NombreUsuario,
            Activo = existingUser.Activo,
            NombreRol = role.NombreRol
        };
    }

    // ============================================================
    // ELIMINAR USUARIO POR IDUSUARIO
    // ============================================================

    public async Task<UserDto> DeleteUser(int idUsuario)
    {
        var user =
            await _userRepository.GetFirstOrDefaultInclude(
                u => u.IdUsuario == idUsuario &&
                     u.IsDelete == '0',
                u => u.Persona,
                u => u.Rol);

        if (user == null)
        {
            return null;
        }

        user.IsDelete = '1';
        user.Activo = '0';

        user.Persona.IsDelete = '1';
        user.Persona.Activo = '0';

        await _userRepository.Update(user);

        await _personRepository.Update(
            user.Persona);

        await _context.SaveChangesAsync();

        return new UserDto
        {
            IdUsuario = user.IdUsuario,
            IdRol = user.IdRol,
            Nombres = user.Persona.Nombres,
            Apellidos = user.Persona.Apellidos,
            FechaNacimiento =
                user.Persona.FechaNacimiento,
            Telefono = user.Persona.Telefono,
            Direccion = user.Persona.Direccion,
            Correo = user.Persona.Correo,
            NombreUsuario = user.NombreUsuario,
            Activo = user.Activo,
            NombreRol = user.Rol.NombreRol
        };
    }

    // ============================================================
    // USUARIOS NO ELIMINADOS
    // ============================================================

    public async Task<List<UserDto>> GetUserNotDeleted()
    {
        var users = await _userRepository.GetAllInclude(
            u => u.Persona,
            u => u.Rol);

        return users
            .Where(u =>
                u.IsDelete == '0' &&
                u.Persona.IsDelete == '0')
            .Select(u => new UserDto
            {
                IdUsuario = u.IdUsuario,
                IdRol = u.IdRol,
                Nombres = u.Persona.Nombres,
                Apellidos = u.Persona.Apellidos,
                FechaNacimiento =
                    u.Persona.FechaNacimiento,
                Telefono = u.Persona.Telefono,
                Direccion = u.Persona.Direccion,
                Correo = u.Persona.Correo,
                NombreUsuario = u.NombreUsuario,
                Activo = u.Activo,
                NombreRol = u.Rol.NombreRol
            })
            .ToList();
    }

    // ============================================================
    // CAMBIO DE CONTRASEÑA DEL PROPIO USUARIO
    // ============================================================

    public async Task<bool> ChangePassword(
        int idUsuario,
        ChangePasswordDto passwordDto)
    {
        var user =
            await _userRepository.GetById(idUsuario);

        if (user == null ||
            user.IsDelete == '1' ||
            user.Activo == '0')
        {
            return false;
        }

        var passwordCorrecta =
            BCrypt.Net.BCrypt.Verify(
                passwordDto.PasswordActual,
                user.Password);

        if (!passwordCorrecta)
        {
            return false;
        }

        user.Password =
            BCrypt.Net.BCrypt.HashPassword(
                passwordDto.NuevaPassword);

        await _userRepository.Update(user);

        await _context.SaveChangesAsync();

        return true;
    }

    // ============================================================
    // CAMBIO DE CONTRASEÑA POR ADMINISTRADOR
    // ============================================================

    public async Task<bool> AdminChangePassword(
        int idUsuario,
        AdminChangePasswordDto passwordDto)
    {
        var user =
            await _userRepository.GetById(idUsuario);

        if (user == null ||
            user.IsDelete == '1' ||
            user.Activo == '0')
        {
            return false;
        }

        if (string.IsNullOrWhiteSpace(
            passwordDto.NuevaPassword))
        {
            return false;
        }

        user.Password =
            BCrypt.Net.BCrypt.HashPassword(
                passwordDto.NuevaPassword);

        await _userRepository.Update(user);

        await _context.SaveChangesAsync();

        return true;
    }
}
