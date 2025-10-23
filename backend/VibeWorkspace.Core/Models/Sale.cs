namespace VibeWorkspace.Core.Models;

public class Sale
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public int? SessionId { get; set; }
    public int Quantity { get; set; }
    public decimal TotalSellAmount { get; set; }
    public decimal TotalBuyAmount { get; set; }
    public decimal Profit { get; set; }
    public DateTime Date { get; set; }
    
    // Navigation properties
    public Product Product { get; set; } = null!;
    public Session? Session { get; set; }
}
