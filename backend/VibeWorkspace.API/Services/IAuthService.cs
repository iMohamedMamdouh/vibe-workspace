using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Services;

public interface IAuthService
{
    Task<LoginResponseDto?> LoginAsync(LoginDto loginDto);
    Task<string> GenerateJwtTokenAsync(string username, string role, int userId);
    Task<bool> ChangePasswordAsync(int userId, string currentPassword, string newPassword);
}
