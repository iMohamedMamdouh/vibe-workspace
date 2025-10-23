using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.Infrastructure.Repositories;

public class SettingsRepository : ISettingsRepository
{
    private readonly VibeWorkspaceDbContext _context;

    public SettingsRepository(VibeWorkspaceDbContext context)
    {
        _context = context;
    }

    public async Task<Settings> GetSettingsAsync()
    {
        var settings = await _context.Settings.FirstOrDefaultAsync();
        if (settings == null)
        {
            // Create default settings if none exist
            settings = new Settings
            {
                HourlyRate = 10.0m, // Legacy field
                FirstHourPrice = 10.0m,
                SecondHourPrice = 10.0m,
                SubsequentHourPrice = 5.0m,
                TaxPercentage = 0.0m,
                WorkspaceName = "Vibe Workspace",
                LastUpdated = DateTime.Now
            };
            _context.Settings.Add(settings);
            await _context.SaveChangesAsync();
        }
        return settings;
    }

    public async Task<Settings> UpdateSettingsAsync(Settings settings)
    {
        settings.LastUpdated = DateTime.Now;
        _context.Settings.Update(settings);
        await _context.SaveChangesAsync();
        return settings;
    }
}
