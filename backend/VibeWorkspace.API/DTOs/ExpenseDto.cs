namespace VibeWorkspace.API.DTOs
{
    public class ExpenseDto
    {
        public int Id { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public DateTime Date { get; set; }
        public string? Notes { get; set; }
        public int CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }
    }

    public class CreateExpenseDto
    {
        public int CategoryId { get; set; }
        public string Description { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public DateTime Date { get; set; }
        public string? Notes { get; set; }
        public int CreatedBy { get; set; }
    }

    public class UpdateExpenseDto
    {
        public int CategoryId { get; set; }
        public string Description { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public DateTime Date { get; set; }
        public string? Notes { get; set; }
    }

    public class ExpenseCategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
    }

    public class CreateExpenseCategoryDto
    {
        public string Name { get; set; } = string.Empty;
    }

    public class UpdateExpenseCategoryDto
    {
        public string Name { get; set; } = string.Empty;
    }

    public class ExpenseFiltersDto
    {
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public int? CategoryId { get; set; }
        public string? SearchTerm { get; set; }
    }
}
