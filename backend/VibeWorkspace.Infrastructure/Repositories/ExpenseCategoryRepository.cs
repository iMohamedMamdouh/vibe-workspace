using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.Infrastructure.Repositories
{
    public class ExpenseCategoryRepository : IExpenseCategoryRepository
    {
        private readonly VibeWorkspaceDbContext _context;

        public ExpenseCategoryRepository(VibeWorkspaceDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ExpenseCategory>> GetAllAsync()
        {
            return await _context.ExpenseCategories
                .OrderBy(c => c.Name)
                .ToListAsync();
        }

        public async Task<ExpenseCategory?> GetByIdAsync(int id)
        {
            return await _context.ExpenseCategories.FindAsync(id);
        }

        public async Task<ExpenseCategory?> GetByNameAsync(string name)
        {
            return await _context.ExpenseCategories
                .FirstOrDefaultAsync(c => c.Name.ToLower() == name.ToLower());
        }

        public async Task<ExpenseCategory> AddAsync(ExpenseCategory category)
        {
            _context.ExpenseCategories.Add(category);
            await _context.SaveChangesAsync();
            return category;
        }

        public async Task<ExpenseCategory?> UpdateAsync(ExpenseCategory category)
        {
            _context.ExpenseCategories.Update(category);
            await _context.SaveChangesAsync();
            return category;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var category = await _context.ExpenseCategories.FindAsync(id);
            if (category == null) return false;

            _context.ExpenseCategories.Remove(category);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> HasExpensesAsync(int categoryId)
        {
            return await _context.Expenses.AnyAsync(e => e.CategoryId == categoryId);
        }
    }
}
