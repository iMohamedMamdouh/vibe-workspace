namespace VibeWorkspace.Core.Models;

public class Session
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public double DurationHours { get; set; }
    public decimal StudyCost { get; set; }
    public string? StudyCostNote { get; set; }
    public decimal TotalCost { get; set; }
    public DateTime Date { get; set; }
    public bool IsActive { get; set; } = true;
    
    // Navigation properties
    public Student Student { get; set; } = null!;
    public ICollection<Sale> Sales { get; set; } = new List<Sale>();
}
