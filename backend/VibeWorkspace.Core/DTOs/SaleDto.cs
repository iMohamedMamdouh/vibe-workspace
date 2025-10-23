namespace VibeWorkspace.Core.DTOs;

public class SaleDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int? SessionId { get; set; }
    public int Quantity { get; set; }
    public decimal TotalSellAmount { get; set; }
    public decimal TotalBuyAmount { get; set; }
    public decimal Profit { get; set; }
    public DateTime Date { get; set; }
}
