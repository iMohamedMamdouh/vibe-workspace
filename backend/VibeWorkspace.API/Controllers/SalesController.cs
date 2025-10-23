using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VibeWorkspace.API.Services;
using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class SalesController : ControllerBase
{
    private readonly ISaleService _saleService;

    public SalesController(ISaleService saleService)
    {
        _saleService = saleService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetAllSales()
    {
        var sales = await _saleService.GetAllSalesAsync();
        return Ok(sales);
    }

    [HttpGet("date-range")]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetSalesByDateRange(
        [FromQuery] string startDate, 
        [FromQuery] string endDate)
    {
        if (!DateTime.TryParse(startDate, out var parsedStartDate) || 
            !DateTime.TryParse(endDate, out var parsedEndDate))
        {
            return BadRequest("Invalid date format. Use YYYY-MM-DD format.");
        }
        
        var sales = await _saleService.GetSalesByDateRangeAsync(parsedStartDate, parsedEndDate);
        return Ok(sales);
    }

    [HttpGet("product/{productId}")]
    public async Task<ActionResult<IEnumerable<SaleDto>>> GetSalesByProduct(int productId)
    {
        var sales = await _saleService.GetSalesByProductIdAsync(productId);
        return Ok(sales);
    }
}
