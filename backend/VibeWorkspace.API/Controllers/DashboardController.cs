using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VibeWorkspace.API.Services;
using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet]
    public async Task<ActionResult<DashboardDto>> GetDashboardData()
    {
        var dashboard = await _dashboardService.GetDashboardDataAsync();
        return Ok(dashboard);
    }

    [HttpGet("revenue-chart")]
    public async Task<ActionResult<IEnumerable<RevenueChartDto>>> GetRevenueChart([FromQuery] int days = 7)
    {
        var chartData = await _dashboardService.GetRevenueChartDataAsync(days);
        return Ok(chartData);
    }
}
