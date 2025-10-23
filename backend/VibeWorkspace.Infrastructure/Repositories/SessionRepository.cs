using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.Infrastructure.Repositories;

public class SessionRepository : ISessionRepository
{
    private readonly VibeWorkspaceDbContext _context;

    public SessionRepository(VibeWorkspaceDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Session>> GetAllAsync()
    {
        return await _context.Sessions
            .Include(s => s.Student)
            .Include(s => s.Sales)
                .ThenInclude(sale => sale.Product)
            .OrderByDescending(s => s.StartTime)
            .ToListAsync();
    }

    public async Task<Session?> GetByIdAsync(int id)
    {
        return await _context.Sessions
            .Include(s => s.Student)
            .Include(s => s.Sales)
                .ThenInclude(sale => sale.Product)
            .FirstOrDefaultAsync(s => s.Id == id);
    }

    public async Task<IEnumerable<Session>> GetActiveSessionsAsync()
    {
        return await _context.Sessions
            .Include(s => s.Student)
            .Where(s => s.IsActive)
            .OrderBy(s => s.StartTime)
            .ToListAsync();
    }

    public async Task<IEnumerable<Session>> GetByStudentIdAsync(int studentId)
    {
        return await _context.Sessions
            .Include(s => s.Sales)
                .ThenInclude(sale => sale.Product)
            .Where(s => s.StudentId == studentId)
            .OrderByDescending(s => s.StartTime)
            .ToListAsync();
    }

    public async Task<IEnumerable<Session>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        // Ensure we're working with date-only comparisons
        var startDateOnly = startDate.Date;
        var endDateOnly = endDate.Date.AddDays(1).AddTicks(-1); // End of the day
        
        return await _context.Sessions
            .Include(s => s.Student)
            .Include(s => s.Sales)
                .ThenInclude(sale => sale.Product)
            .Where(s => s.Date >= startDateOnly && s.Date <= endDateOnly)
            .OrderByDescending(s => s.StartTime)
            .ToListAsync();
    }

    public async Task<Session> CreateAsync(Session session)
    {
        session.Date = DateTime.Now.Date;
        _context.Sessions.Add(session);
        await _context.SaveChangesAsync();
        return session;
    }

    public async Task<Session> UpdateAsync(Session session)
    {
        _context.Sessions.Update(session);
        await _context.SaveChangesAsync();
        return session;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var session = await _context.Sessions.FindAsync(id);
        if (session == null) return false;

        _context.Sessions.Remove(session);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<Session?> GetActiveSessionByStudentIdAsync(int studentId)
    {
        return await _context.Sessions
            .Include(s => s.Student)
            .FirstOrDefaultAsync(s => s.StudentId == studentId && s.IsActive);
    }
}
