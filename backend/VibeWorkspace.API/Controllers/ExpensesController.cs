using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VibeWorkspace.API.DTOs;
using VibeWorkspace.API.Services;

namespace VibeWorkspace.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class ExpensesController : ControllerBase
    {
        private readonly IExpenseService _expenseService;

        public ExpensesController(IExpenseService expenseService)
        {
            _expenseService = expenseService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ExpenseDto>>> GetExpenses([FromQuery] ExpenseFiltersDto? filters)
        {
            try
            {
                IEnumerable<ExpenseDto> expenses;
                
                if (filters != null && (filters.StartDate.HasValue || filters.EndDate.HasValue || 
                    filters.CategoryId.HasValue || !string.IsNullOrEmpty(filters.SearchTerm)))
                {
                    expenses = await _expenseService.GetExpensesWithFiltersAsync(filters);
                }
                else
                {
                    expenses = await _expenseService.GetAllExpensesAsync();
                }

                return Ok(expenses);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ExpenseDto>> GetExpense(int id)
        {
            try
            {
                var expense = await _expenseService.GetExpenseByIdAsync(id);
                if (expense == null)
                {
                    return NotFound(new { message = "Expense not found" });
                }
                return Ok(expense);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult<ExpenseDto>> CreateExpense([FromBody] CreateExpenseDto createExpenseDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var expense = await _expenseService.CreateExpenseAsync(createExpenseDto);
                return CreatedAtAction(nameof(GetExpense), new { id = expense.Id }, expense);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<ExpenseDto>> UpdateExpense(int id, [FromBody] UpdateExpenseDto updateExpenseDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var expense = await _expenseService.UpdateExpenseAsync(id, updateExpenseDto);
                if (expense == null)
                {
                    return NotFound(new { message = "Expense not found" });
                }

                return Ok(expense);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteExpense(int id)
        {
            try
            {
                var result = await _expenseService.DeleteExpenseAsync(id);
                if (!result)
                {
                    return NotFound(new { message = "Expense not found" });
                }

                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("total")]
        public async Task<ActionResult<decimal>> GetTotalExpenses([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            try
            {
                var total = await _expenseService.GetTotalExpensesAsync(startDate, endDate);
                return Ok(total);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
