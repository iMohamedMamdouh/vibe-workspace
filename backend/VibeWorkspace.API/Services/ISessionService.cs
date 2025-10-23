using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Services;

public interface ISessionService
{
    Task<IEnumerable<SessionDto>> GetAllSessionsAsync();
    Task<SessionDto?> GetSessionByIdAsync(int id);
    Task<IEnumerable<SessionDto>> GetActiveSessionsAsync();
    Task<IEnumerable<SessionDto>> GetSessionsByStudentIdAsync(int studentId);
    Task<SessionDto> StartSessionAsync(StartSessionDto startSessionDto);
    Task<SessionDto?> EndSessionAsync(EndSessionDto endSessionDto);
    Task<IEnumerable<SessionDto>> GetSessionsByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<SessionDto?> UpdateSessionStudyCostAsync(int sessionId, decimal studyCost, string? note);
    Task<bool> DeleteSessionAsync(int id);
}
