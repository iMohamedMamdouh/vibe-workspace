using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly VibeWorkspaceDbContext _context;

    public UserRepository(VibeWorkspaceDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetByUsernameAsync(string username)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Username == username);
    }

    public async Task<User?> GetByIdAsync(int id)
    {
        return await _context.Users.FindAsync(id);
    }

    public async Task<User> CreateAsync(User user)
    {
        user.CreatedDate = DateTime.Now;
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return user;
    }

    public async Task<User> UpdateAsync(User user)
    {
        _context.Users.Update(user);
        await _context.SaveChangesAsync();
        return user;
    }

    public async Task<bool> UpdatePasswordAsync(int userId, string passwordHash)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        user.PasswordHash = passwordHash;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> UpdateLastLoginAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        user.LastLogin = DateTime.Now;
        await _context.SaveChangesAsync();
        return true;
    }
}
