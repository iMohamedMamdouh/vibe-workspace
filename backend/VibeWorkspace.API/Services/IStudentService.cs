using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Services;

public interface IStudentService
{
    Task<IEnumerable<StudentDto>> GetAllStudentsAsync();
    Task<StudentDto?> GetStudentByIdAsync(int id);
    Task<IEnumerable<StudentDto>> SearchStudentsAsync(string searchTerm);
    Task<StudentDto> CreateStudentAsync(CreateStudentDto createStudentDto);
    Task<StudentDto?> UpdateStudentAsync(int id, UpdateStudentDto updateStudentDto);
    Task<bool> DeleteStudentAsync(int id);
}
