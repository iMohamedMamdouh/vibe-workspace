using VibeWorkspace.API.DTOs;

namespace VibeWorkspace.API.Services
{
    public interface IExpenseService
    {
        Task<IEnumerable<ExpenseDto>> GetAllExpensesAsync();
        Task<ExpenseDto?> GetExpenseByIdAsync(int id);
        Task<IEnumerable<ExpenseDto>> GetExpensesWithFiltersAsync(ExpenseFiltersDto filters);
        Task<ExpenseDto> CreateExpenseAsync(CreateExpenseDto createExpenseDto);
        Task<ExpenseDto?> UpdateExpenseAsync(int id, UpdateExpenseDto updateExpenseDto);
        Task<bool> DeleteExpenseAsync(int id);
        Task<decimal> GetTotalExpensesAsync(DateTime? startDate = null, DateTime? endDate = null);
        Task<IEnumerable<ExpenseCategoryDto>> GetAllCategoriesAsync();
        Task<ExpenseCategoryDto?> GetCategoryByIdAsync(int id);
        Task<ExpenseCategoryDto> CreateCategoryAsync(CreateExpenseCategoryDto createCategoryDto);
        Task<ExpenseCategoryDto?> UpdateCategoryAsync(int id, UpdateExpenseCategoryDto updateCategoryDto);
        Task<bool> DeleteCategoryAsync(int id);
    }
}
