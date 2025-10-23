using VibeWorkspace.Core.Models;

namespace VibeWorkspace.Core.Interfaces;

public interface ISaleRepository
{
    Task<IEnumerable<Sale>> GetAllAsync();
    Task<Sale?> GetByIdAsync(int id);
    Task<IEnumerable<Sale>> GetBySessionIdAsync(int sessionId);
    Task<IEnumerable<Sale>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<IEnumerable<Sale>> GetByProductIdAsync(int productId);
    Task<Sale> CreateAsync(Sale sale);
    Task<IEnumerable<Sale>> CreateBulkAsync(IEnumerable<Sale> sales);
    Task<bool> DeleteAsync(int id);
    Task<bool> DeleteByProductIdAsync(int productId);
}
