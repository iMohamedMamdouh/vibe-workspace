using VibeWorkspace.Core.Models;

namespace VibeWorkspace.Core.Interfaces;

public interface ISettingsRepository
{
    Task<Settings> GetSettingsAsync();
    Task<Settings> UpdateSettingsAsync(Settings settings);
}
