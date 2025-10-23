using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.Infrastructure.Repositories
{
    public class ExpenseRepository : IExpenseRepository
    {
        private readonly VibeWorkspaceDbContext _context;

        public ExpenseRepository(VibeWorkspaceDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Expense>> GetAllAsync()
        {
            return await _context.Expenses
                .Include(e => e.Category)
                .OrderByDescending(e => e.Date)
                .ToListAsync();
        }

        public async Task<Expense?> GetByIdAsync(int id)
        {
            return await _context.Expenses
                .Include(e => e.Category)
                .FirstOrDefaultAsync(e => e.Id == id);
        }

        public async Task<IEnumerable<Expense>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            return await _context.Expenses
                .Include(e => e.Category)
                .Where(e => e.Date >= startDate && e.Date <= endDate)
                .OrderByDescending(e => e.Date)
                .ToListAsync();
        }

        public async Task<IEnumerable<Expense>> GetByCategoryAsync(int categoryId)
        {
            return await _context.Expenses
                .Include(e => e.Category)
                .Where(e => e.CategoryId == categoryId)
                .OrderByDescending(e => e.Date)
                .ToListAsync();
        }

        public async Task<IEnumerable<Expense>> SearchAsync(string searchTerm)
        {
            return await _context.Expenses
                .Include(e => e.Category)
                .Where(e => e.Description.Contains(searchTerm) || 
                           (e.Notes != null && e.Notes.Contains(searchTerm)))
                .OrderByDescending(e => e.Date)
                .ToListAsync();
        }

        public async Task<Expense> AddAsync(Expense expense)
        {
            _context.Expenses.Add(expense);
            await _context.SaveChangesAsync();
            return await GetByIdAsync(expense.Id) ?? expense;
        }

        public async Task<Expense?> UpdateAsync(Expense expense)
        {
            _context.Expenses.Update(expense);
            await _context.SaveChangesAsync();
            return await GetByIdAsync(expense.Id);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var expense = await _context.Expenses.FindAsync(id);
            if (expense == null) return false;

            _context.Expenses.Remove(expense);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<decimal> GetTotalExpensesAsync(DateTime? startDate = null, DateTime? endDate = null)
        {
            var query = _context.Expenses.AsQueryable();

            if (startDate.HasValue)
                query = query.Where(e => e.Date >= startDate.Value);

            if (endDate.HasValue)
                query = query.Where(e => e.Date <= endDate.Value);

            return await query.SumAsync(e => e.Amount);
        }

        public async Task<IEnumerable<Expense>> GetExpensesWithFiltersAsync(DateTime? startDate, DateTime? endDate, int? categoryId, string? searchTerm)
        {
            var query = _context.Expenses.Include(e => e.Category).AsQueryable();

            if (startDate.HasValue)
                query = query.Where(e => e.Date >= startDate.Value);

            if (endDate.HasValue)
                query = query.Where(e => e.Date <= endDate.Value);

            if (categoryId.HasValue)
                query = query.Where(e => e.CategoryId == categoryId.Value);

            if (!string.IsNullOrEmpty(searchTerm))
                query = query.Where(e => e.Description.Contains(searchTerm) || 
                                       (e.Notes != null && e.Notes.Contains(searchTerm)));

            return await query.OrderByDescending(e => e.Date).ToListAsync();
        }
    }
}
