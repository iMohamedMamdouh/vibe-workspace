using VibeWorkspace.Core.Models;

namespace VibeWorkspace.Core.Interfaces;

public interface ISessionRepository
{
    Task<IEnumerable<Session>> GetAllAsync();
    Task<Session?> GetByIdAsync(int id);
    Task<IEnumerable<Session>> GetActiveSessionsAsync();
    Task<IEnumerable<Session>> GetByStudentIdAsync(int studentId);
    Task<IEnumerable<Session>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<Session> CreateAsync(Session session);
    Task<Session> UpdateAsync(Session session);
    Task<bool> DeleteAsync(int id);
    Task<Session?> GetActiveSessionByStudentIdAsync(int studentId);
}
