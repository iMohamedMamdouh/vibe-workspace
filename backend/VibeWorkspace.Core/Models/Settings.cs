namespace VibeWorkspace.Core.Models;

public class Settings
{
    public int Id { get; set; }
    public decimal HourlyRate { get; set; } = 10.0m; // Legacy field - kept for compatibility
    public decimal FirstHourPrice { get; set; } = 10.0m;
    public decimal SecondHourPrice { get; set; } = 10.0m;
    public decimal SubsequentHourPrice { get; set; } = 5.0m;
    public decimal TaxPercentage { get; set; } = 0.0m;
    public string WorkspaceName { get; set; } = "Vibe Workspace";
    public DateTime LastUpdated { get; set; }
}
