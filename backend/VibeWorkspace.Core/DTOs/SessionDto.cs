namespace VibeWorkspace.Core.DTOs;

public class SessionDto
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime? EndTime { get; set; }
    public double DurationHours { get; set; }
    public decimal StudyCost { get; set; }
    public string? StudyCostNote { get; set; }
    public decimal TotalCost { get; set; }
    public DateTime Date { get; set; }
    public bool IsActive { get; set; }
    public List<SaleDto> Sales { get; set; } = new();
}

public class StartSessionDto
{
    public int StudentId { get; set; }
}

public class EndSessionDto
{
    public int SessionId { get; set; }
    public List<ProductPurchaseDto> Purchases { get; set; } = new();
}

public class UpdateSessionStudyCostDto
{
    public decimal StudyCost { get; set; }
    public string? Note { get; set; }
}

public class ProductPurchaseDto
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
}
