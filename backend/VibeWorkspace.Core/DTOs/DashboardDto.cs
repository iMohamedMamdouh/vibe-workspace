namespace VibeWorkspace.Core.DTOs;

public class DashboardDto
{
    public decimal TodayIncome { get; set; }
    public decimal TodayProfit { get; set; }
    public decimal TodayExpenses { get; set; }
    public decimal NetProfit { get; set; }
    public double TodayStudyHours { get; set; }
    public int TodaySessions { get; set; }
    public int ActiveSessions { get; set; }
    public int TotalStudents { get; set; }
    public int LowStockItems { get; set; }
    public List<RevenueChartDto> RevenueChart { get; set; } = new();
    public List<TopProductDto> TopProducts { get; set; } = new();
    public List<RecentSessionDto> RecentSessions { get; set; } = new();
}

public class RevenueChartDto
{
    public string Date { get; set; } = string.Empty;
    public decimal StudyRevenue { get; set; }
    public decimal CoffeeRevenue { get; set; }
    public decimal TotalRevenue { get; set; }
}

public class TopProductDto
{
    public string Name { get; set; } = string.Empty;
    public int QuantitySold { get; set; }
    public decimal Revenue { get; set; }
}

public class RecentSessionDto
{
    public string StudentName { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public decimal TotalCost { get; set; }
    public bool IsActive { get; set; }
}
