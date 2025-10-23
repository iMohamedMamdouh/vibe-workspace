using VibeWorkspace.Core.Models;

namespace VibeWorkspace.Core.Interfaces
{
    public interface IExpenseRepository
    {
        Task<IEnumerable<Expense>> GetAllAsync();
        Task<Expense?> GetByIdAsync(int id);
        Task<IEnumerable<Expense>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<IEnumerable<Expense>> GetByCategoryAsync(int categoryId);
        Task<IEnumerable<Expense>> SearchAsync(string searchTerm);
        Task<Expense> AddAsync(Expense expense);
        Task<Expense?> UpdateAsync(Expense expense);
        Task<bool> DeleteAsync(int id);
        Task<decimal> GetTotalExpensesAsync(DateTime? startDate = null, DateTime? endDate = null);
        Task<IEnumerable<Expense>> GetExpensesWithFiltersAsync(DateTime? startDate, DateTime? endDate, int? categoryId, string? searchTerm);
    }
}
