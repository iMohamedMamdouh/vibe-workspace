using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VibeWorkspace.API.Services;
using VibeWorkspace.Core.Models;

namespace VibeWorkspace.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class SettingsController : ControllerBase
{
    private readonly ISettingsService _settingsService;

    public SettingsController(ISettingsService settingsService)
    {
        _settingsService = settingsService;
    }

    [HttpGet]
    public async Task<ActionResult<Settings>> GetSettings()
    {
        var settings = await _settingsService.GetSettingsAsync();
        return Ok(settings);
    }

    [HttpPut]
    public async Task<ActionResult<Settings>> UpdateSettings([FromBody] Settings settings)
    {
        var updatedSettings = await _settingsService.UpdateSettingsAsync(settings);
        return Ok(updatedSettings);
    }
}
