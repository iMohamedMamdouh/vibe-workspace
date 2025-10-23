using VibeWorkspace.Core.Models;

namespace VibeWorkspace.Core.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByUsernameAsync(string username);
    Task<User?> GetByIdAsync(int id);
    Task<User> CreateAsync(User user);
    Task<User> UpdateAsync(User user);
    Task<bool> UpdatePasswordAsync(int userId, string passwordHash);
    Task<bool> UpdateLastLoginAsync(int userId);
}
