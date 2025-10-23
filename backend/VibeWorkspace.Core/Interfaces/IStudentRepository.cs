using VibeWorkspace.Core.Models;

namespace VibeWorkspace.Core.Interfaces;

public interface IStudentRepository
{
    Task<IEnumerable<Student>> GetAllAsync();
    Task<Student?> GetByIdAsync(int id);
    Task<Student?> GetByPhoneAsync(string phone);
    Task<IEnumerable<Student>> SearchAsync(string searchTerm);
    Task<Student> CreateAsync(Student student);
    Task<Student> UpdateAsync(Student student);
    Task<bool> DeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
}
