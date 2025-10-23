using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.Infrastructure.Repositories;

public class StudentRepository : IStudentRepository
{
    private readonly VibeWorkspaceDbContext _context;

    public StudentRepository(VibeWorkspaceDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Student>> GetAllAsync()
    {
        return await _context.Students
            .Include(s => s.Sessions)
            .OrderBy(s => s.Name)
            .ToListAsync();
    }

    public async Task<Student?> GetByIdAsync(int id)
    {
        return await _context.Students
            .Include(s => s.Sessions)
            .FirstOrDefaultAsync(s => s.Id == id);
    }

    public async Task<Student?> GetByPhoneAsync(string phone)
    {
        return await _context.Students
            .Include(s => s.Sessions)
            .FirstOrDefaultAsync(s => s.Phone == phone);
    }

    public async Task<IEnumerable<Student>> SearchAsync(string searchTerm)
    {
        return await _context.Students
            .Include(s => s.Sessions)
            .Where(s => s.Name.Contains(searchTerm) || s.Phone.Contains(searchTerm) || s.College.Contains(searchTerm))
            .OrderBy(s => s.Name)
            .ToListAsync();
    }

    public async Task<Student> CreateAsync(Student student)
    {
        student.JoinDate = DateTime.Now;
        _context.Students.Add(student);
        await _context.SaveChangesAsync();
        return student;
    }

    public async Task<Student> UpdateAsync(Student student)
    {
        _context.Students.Update(student);
        await _context.SaveChangesAsync();
        return student;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var student = await _context.Students.FindAsync(id);
        if (student == null) return false;

        _context.Students.Remove(student);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _context.Students.AnyAsync(s => s.Id == id);
    }
}
