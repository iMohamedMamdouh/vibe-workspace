using VibeWorkspace.Core.Models;

namespace VibeWorkspace.API.Services;

public interface ISettingsService
{
    Task<Settings> GetSettingsAsync();
    Task<Settings> UpdateSettingsAsync(Settings settings);
}
