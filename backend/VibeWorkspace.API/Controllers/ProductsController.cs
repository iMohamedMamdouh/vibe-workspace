using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VibeWorkspace.API.Services;
using VibeWorkspace.Core.DTOs;

namespace VibeWorkspace.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetAllProducts()
    {
        var products = await _productService.GetAllProductsAsync();
        return Ok(products);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProductDto>> GetProduct(int id)
    {
        var product = await _productService.GetProductByIdAsync(id);
        if (product == null)
        {
            return NotFound();
        }
        return Ok(product);
    }

    [HttpGet("low-stock")]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetLowStockProducts([FromQuery] int threshold = 10)
    {
        var products = await _productService.GetLowStockProductsAsync(threshold);
        return Ok(products);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ProductDto>> CreateProduct([FromBody] CreateProductDto createProductDto)
    {
        var product = await _productService.CreateProductAsync(createProductDto);
        return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ProductDto>> UpdateProduct(int id, [FromBody] UpdateProductDto updateProductDto)
    {
        var product = await _productService.UpdateProductAsync(id, updateProductDto);
        if (product == null)
        {
            return NotFound();
        }
        return Ok(product);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteProduct(int id)
    {
        // Check if product exists
        var product = await _productService.GetProductByIdAsync(id);
        if (product == null)
        {
            return NotFound(new { message = "Product not found" });
        }

        try
        {
            var result = await _productService.DeleteProductAsync(id);
            if (!result)
            {
                return BadRequest(new { message = "Failed to delete product" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id}/force")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> ForceDeleteProduct(int id)
    {
        // Check if product exists
        var product = await _productService.GetProductByIdAsync(id);
        if (product == null)
        {
            return NotFound(new { message = "Product not found" });
        }

        try
        {
            var result = await _productService.ForceDeleteProductAsync(id);
            if (!result)
            {
                return BadRequest(new { message = "Failed to force delete product" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = $"Force delete failed: {ex.Message}" });
        }
    }

    [HttpPost("add-stock")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> AddStock([FromBody] AddStockDto addStockDto)
    {
        var result = await _productService.AddStockAsync(addStockDto);
        if (!result)
        {
            return NotFound();
        }
        return Ok(new { message = "Stock updated successfully" });
    }
}
