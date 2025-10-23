using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Services;

public interface ISaleService
{
    Task<IEnumerable<SaleDto>> GetAllSalesAsync();
    Task<IEnumerable<SaleDto>> GetSalesByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<IEnumerable<SaleDto>> GetSalesByProductIdAsync(int productId);
}
