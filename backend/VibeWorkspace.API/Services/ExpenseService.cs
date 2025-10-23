using AutoMapper;
using VibeWorkspace.API.DTOs;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;

namespace VibeWorkspace.API.Services
{
    public class ExpenseService : IExpenseService
    {
        private readonly IExpenseRepository _expenseRepository;
        private readonly IExpenseCategoryRepository _categoryRepository;
        private readonly IMapper _mapper;

        public ExpenseService(IExpenseRepository expenseRepository, IExpenseCategoryRepository categoryRepository, IMapper mapper)
        {
            _expenseRepository = expenseRepository;
            _categoryRepository = categoryRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<ExpenseDto>> GetAllExpensesAsync()
        {
            var expenses = await _expenseRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<ExpenseDto>>(expenses);
        }

        public async Task<ExpenseDto?> GetExpenseByIdAsync(int id)
        {
            var expense = await _expenseRepository.GetByIdAsync(id);
            return expense != null ? _mapper.Map<ExpenseDto>(expense) : null;
        }

        public async Task<IEnumerable<ExpenseDto>> GetExpensesWithFiltersAsync(ExpenseFiltersDto filters)
        {
            var expenses = await _expenseRepository.GetExpensesWithFiltersAsync(
                filters.StartDate, 
                filters.EndDate, 
                filters.CategoryId, 
                filters.SearchTerm);
            return _mapper.Map<IEnumerable<ExpenseDto>>(expenses);
        }

        public async Task<ExpenseDto> CreateExpenseAsync(CreateExpenseDto createExpenseDto)
        {
            var expense = _mapper.Map<Expense>(createExpenseDto);
            var createdExpense = await _expenseRepository.AddAsync(expense);
            return _mapper.Map<ExpenseDto>(createdExpense);
        }

        public async Task<ExpenseDto?> UpdateExpenseAsync(int id, UpdateExpenseDto updateExpenseDto)
        {
            var existingExpense = await _expenseRepository.GetByIdAsync(id);
            if (existingExpense == null) return null;

            _mapper.Map(updateExpenseDto, existingExpense);
            var updatedExpense = await _expenseRepository.UpdateAsync(existingExpense);
            return updatedExpense != null ? _mapper.Map<ExpenseDto>(updatedExpense) : null;
        }

        public async Task<bool> DeleteExpenseAsync(int id)
        {
            return await _expenseRepository.DeleteAsync(id);
        }

        public async Task<decimal> GetTotalExpensesAsync(DateTime? startDate = null, DateTime? endDate = null)
        {
            return await _expenseRepository.GetTotalExpensesAsync(startDate, endDate);
        }

        public async Task<IEnumerable<ExpenseCategoryDto>> GetAllCategoriesAsync()
        {
            var categories = await _categoryRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<ExpenseCategoryDto>>(categories);
        }

        public async Task<ExpenseCategoryDto?> GetCategoryByIdAsync(int id)
        {
            var category = await _categoryRepository.GetByIdAsync(id);
            return category != null ? _mapper.Map<ExpenseCategoryDto>(category) : null;
        }

        public async Task<ExpenseCategoryDto> CreateCategoryAsync(CreateExpenseCategoryDto createCategoryDto)
        {
            // Check if category name already exists
            var existingCategory = await _categoryRepository.GetByNameAsync(createCategoryDto.Name);
            if (existingCategory != null)
            {
                throw new InvalidOperationException($"Category '{createCategoryDto.Name}' already exists.");
            }

            var category = _mapper.Map<ExpenseCategory>(createCategoryDto);
            var createdCategory = await _categoryRepository.AddAsync(category);
            return _mapper.Map<ExpenseCategoryDto>(createdCategory);
        }

        public async Task<ExpenseCategoryDto?> UpdateCategoryAsync(int id, UpdateExpenseCategoryDto updateCategoryDto)
        {
            var existingCategory = await _categoryRepository.GetByIdAsync(id);
            if (existingCategory == null) return null;

            // Check if new name already exists (excluding current category)
            var categoryWithSameName = await _categoryRepository.GetByNameAsync(updateCategoryDto.Name);
            if (categoryWithSameName != null && categoryWithSameName.Id != id)
            {
                throw new InvalidOperationException($"Category '{updateCategoryDto.Name}' already exists.");
            }

            _mapper.Map(updateCategoryDto, existingCategory);
            var updatedCategory = await _categoryRepository.UpdateAsync(existingCategory);
            return updatedCategory != null ? _mapper.Map<ExpenseCategoryDto>(updatedCategory) : null;
        }

        public async Task<bool> DeleteCategoryAsync(int id)
        {
            // Check if category has expenses
            var hasExpenses = await _categoryRepository.HasExpensesAsync(id);
            if (hasExpenses)
            {
                throw new InvalidOperationException("Cannot delete category that has associated expenses.");
            }

            return await _categoryRepository.DeleteAsync(id);
        }
    }
}
