using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VibeWorkspace.API.Services;
using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SessionsController : ControllerBase
{
    private readonly ISessionService _sessionService;

    public SessionsController(ISessionService sessionService)
    {
        _sessionService = sessionService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SessionDto>>> GetAllSessions()
    {
        var sessions = await _sessionService.GetAllSessionsAsync();
        return Ok(sessions);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<SessionDto>> GetSession(int id)
    {
        var session = await _sessionService.GetSessionByIdAsync(id);
        if (session == null)
        {
            return NotFound();
        }
        return Ok(session);
    }

    [HttpGet("active")]
    public async Task<ActionResult<IEnumerable<SessionDto>>> GetActiveSessions()
    {
        var sessions = await _sessionService.GetActiveSessionsAsync();
        return Ok(sessions);
    }

    [HttpGet("student/{studentId}")]
    public async Task<ActionResult<IEnumerable<SessionDto>>> GetSessionsByStudent(int studentId)
    {
        var sessions = await _sessionService.GetSessionsByStudentIdAsync(studentId);
        return Ok(sessions);
    }

    [HttpGet("date-range")]
    public async Task<ActionResult<IEnumerable<SessionDto>>> GetSessionsByDateRange(
        [FromQuery] string startDate, 
        [FromQuery] string endDate)
    {
        if (!DateTime.TryParse(startDate, out var parsedStartDate) || 
            !DateTime.TryParse(endDate, out var parsedEndDate))
        {
            return BadRequest("Invalid date format. Use YYYY-MM-DD format.");
        }
        
        var sessions = await _sessionService.GetSessionsByDateRangeAsync(parsedStartDate, parsedEndDate);
        return Ok(sessions);
    }

    [HttpPut("{id}/study-cost")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<ActionResult<SessionDto>> UpdateSessionStudyCost(int id, [FromBody] UpdateSessionStudyCostDto dto)
    {
        var updated = await _sessionService.UpdateSessionStudyCostAsync(id, dto.StudyCost, dto.Note);
        if (updated == null)
        {
            return NotFound();
        }
        return Ok(updated);
    }

    [HttpPost("start")]
    public async Task<ActionResult<SessionDto>> StartSession([FromBody] StartSessionDto startSessionDto)
    {
        try
        {
            var session = await _sessionService.StartSessionAsync(startSessionDto);
            return Ok(session);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("end")]
    public async Task<ActionResult<SessionDto>> EndSession([FromBody] EndSessionDto endSessionDto)
    {
        try
        {
            var session = await _sessionService.EndSessionAsync(endSessionDto);
            if (session == null)
            {
                return NotFound();
            }
            return Ok(session);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteSession(int id)
    {
        var session = await _sessionService.GetSessionByIdAsync(id);
        if (session == null)
        {
            return NotFound();
        }

        var result = await _sessionService.DeleteSessionAsync(id);
        if (!result)
        {
            return NotFound();
        }

        return NoContent();
    }
}
