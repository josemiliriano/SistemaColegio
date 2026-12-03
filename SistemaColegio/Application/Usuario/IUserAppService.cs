using Application.Usuario.DTOs;
using Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Application.Usuario
{
    public interface IUserAppService
    {
        Task<UserDto> AddUser(CreateUserDto user);
        Task<List<UserDto>> GetAllUser();
        Task<UserDto> GetUserById(int idUsuario);
        Task<UserDto> UpdateUser(int idUsuario, UserDto user);
        Task<UserDto> DeleteUser(int idUsuario);
        Task<List<UserDto>> GetUserNotDeleted();
        Task<bool> ChangePassword(int idUsuario, ChangePasswordDto passwordDto);
        Task<bool> AdminChangePassword( int idUsuario, AdminChangePasswordDto passwordDto);
    }
}
