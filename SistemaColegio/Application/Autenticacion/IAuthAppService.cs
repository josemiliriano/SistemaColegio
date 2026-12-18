using Application.Autenticacion.DTOs;
using Application.Usuario.DTOs;

namespace Application.Autenticacion
{
    public interface IAuthAppService
    {
        Task<LoginResponseDto?> Login(LoginDto loginDto);        
    }
}