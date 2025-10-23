using VibeWorkspace.Core.Models;

namespace VibeWorkspace.Core.Interfaces
{
    public interface IExpenseCategoryRepository
    {
        Task<IEnumerable<ExpenseCategory>> GetAllAsync();
        Task<ExpenseCategory?> GetByIdAsync(int id);
        Task<ExpenseCategory?> GetByNameAsync(string name);
        Task<ExpenseCategory> AddAsync(ExpenseCategory category);
        Task<ExpenseCategory?> UpdateAsync(ExpenseCategory category);
        Task<bool> DeleteAsync(int id);
        Task<bool> HasExpensesAsync(int categoryId);
    }
}
