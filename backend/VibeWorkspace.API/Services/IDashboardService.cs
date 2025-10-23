using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Services;

public interface IDashboardService
{
    Task<DashboardDto> GetDashboardDataAsync();
    Task<IEnumerable<RevenueChartDto>> GetRevenueChartDataAsync(int days = 7);
}
