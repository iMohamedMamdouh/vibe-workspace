using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.DTOs;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.API.Services;

public class DashboardService : IDashboardService
{
    private readonly VibeWorkspaceDbContext _context;

    public DashboardService(VibeWorkspaceDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardDto> GetDashboardDataAsync()
    {
        var today = DateTime.Today;
        var todayEnd = today.AddDays(1);

        // Today's metrics
        var todaySessions = await _context.Sessions
            .Where(s => s.Date >= today && s.Date < todayEnd)
            .ToListAsync();

        var todaySales = await _context.Sales
            .Where(s => s.Date >= today && s.Date < todayEnd)
            .ToListAsync();

        var todayIncome = todaySessions.Sum(s => s.TotalCost);
        var todayStudyProfit = todaySessions.Sum(s => s.StudyCost); // Study sessions are pure profit
        var todayCoffeeProfit = todaySales.Sum(s => s.Profit); // Coffee corner profit margin
        var todayProfit = todayStudyProfit + todayCoffeeProfit; // Total profit
        
        // Today's expenses
        var todayExpenses = await _context.Expenses
            .Where(e => e.Date >= today && e.Date < todayEnd)
            .SumAsync(e => e.Amount);
        
        var netProfit = todayProfit - todayExpenses; // Net profit after expenses
        var todayStudyHours = todaySessions.Sum(s => s.DurationHours);
        var todaySessionCount = todaySessions.Count;

        // Active sessions
        var activeSessions = await _context.Sessions.CountAsync(s => s.IsActive);

        // Total students
        var totalStudents = await _context.Students.CountAsync();

        // Low stock items
        var lowStockItems = await _context.Products.CountAsync(p => p.StockQuantity <= 10);

        // Recent sessions
        var recentSessions = await _context.Sessions
            .Include(s => s.Student)
            .OrderByDescending(s => s.StartTime)
            .Take(5)
            .Select(s => new RecentSessionDto
            {
                StudentName = s.Student.Name,
                StartTime = s.StartTime,
                EndTime = s.EndTime,
                TotalCost = s.TotalCost,
                IsActive = s.IsActive
            })
            .ToListAsync();

        // Top products (last 30 days)
        var thirtyDaysAgo = today.AddDays(-30);
        var topProducts = await _context.Sales
            .Include(s => s.Product)
            .Where(s => s.Date >= thirtyDaysAgo)
            .GroupBy(s => new { s.ProductId, s.Product.Name })
            .Select(g => new TopProductDto
            {
                Name = g.Key.Name,
                QuantitySold = g.Sum(s => s.Quantity),
                Revenue = g.Sum(s => s.TotalSellAmount)
            })
            .OrderByDescending(p => p.Revenue)
            .Take(5)
            .ToListAsync();

        // Revenue chart data (last 7 days)
        var revenueChart = await GetRevenueChartDataAsync(7);

        return new DashboardDto
        {
            TodayIncome = todayIncome,
            TodayProfit = todayProfit,
            TodayExpenses = todayExpenses,
            NetProfit = netProfit,
            TodayStudyHours = todayStudyHours,
            TodaySessions = todaySessionCount,
            ActiveSessions = activeSessions,
            TotalStudents = totalStudents,
            LowStockItems = lowStockItems,
            RecentSessions = recentSessions.ToList(),
            TopProducts = topProducts,
            RevenueChart = revenueChart.ToList()
        };
    }

    public async Task<IEnumerable<RevenueChartDto>> GetRevenueChartDataAsync(int days = 7)
    {
        var startDate = DateTime.Today.AddDays(-days + 1);
        var result = new List<RevenueChartDto>();

        for (int i = 0; i < days; i++)
        {
            var date = startDate.AddDays(i);
            var nextDate = date.AddDays(1);

            var studyRevenue = await _context.Sessions
                .Where(s => s.Date >= date && s.Date < nextDate)
                .SumAsync(s => s.StudyCost);

            var coffeeRevenue = await _context.Sales
                .Where(s => s.Date >= date && s.Date < nextDate)
                .SumAsync(s => s.TotalSellAmount);

            result.Add(new RevenueChartDto
            {
                Date = date.ToString("MMM dd"),
                StudyRevenue = studyRevenue,
                CoffeeRevenue = coffeeRevenue,
                TotalRevenue = studyRevenue + coffeeRevenue
            });
        }

        return result;
    }
}
