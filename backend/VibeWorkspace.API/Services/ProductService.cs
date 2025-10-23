using AutoMapper;
using VibeWorkspace.Core.DTOs;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;

namespace VibeWorkspace.API.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ISaleRepository _saleRepository;
    private readonly IMapper _mapper;

    public ProductService(IProductRepository productRepository, ISaleRepository saleRepository, IMapper mapper)
    {
        _productRepository = productRepository;
        _saleRepository = saleRepository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<ProductDto>> GetAllProductsAsync()
    {
        var products = await _productRepository.GetAllAsync();
        return _mapper.Map<IEnumerable<ProductDto>>(products);
    }

    public async Task<ProductDto?> GetProductByIdAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);
        return product == null ? null : _mapper.Map<ProductDto>(product);
    }

    public async Task<IEnumerable<ProductDto>> GetLowStockProductsAsync(int threshold = 10)
    {
        var products = await _productRepository.GetLowStockAsync(threshold);
        return _mapper.Map<IEnumerable<ProductDto>>(products);
    }

    public async Task<ProductDto> CreateProductAsync(CreateProductDto createProductDto)
    {
        var product = _mapper.Map<Product>(createProductDto);
        var createdProduct = await _productRepository.CreateAsync(product);
        return _mapper.Map<ProductDto>(createdProduct);
    }

    public async Task<ProductDto?> UpdateProductAsync(int id, UpdateProductDto updateProductDto)
    {
        var existingProduct = await _productRepository.GetByIdAsync(id);
        if (existingProduct == null) return null;

        _mapper.Map(updateProductDto, existingProduct);
        var updatedProduct = await _productRepository.UpdateAsync(existingProduct);
        return _mapper.Map<ProductDto>(updatedProduct);
    }

    public async Task<bool> DeleteProductAsync(int id)
    {
        // Check if product has any sales records
        var productSales = await _saleRepository.GetByProductIdAsync(id);
        
        if (productSales.Any())
        {
            // Check if any sales are linked to active sessions
            var activeSales = productSales.Where(s => s.SessionId != null).ToList();
            
            if (activeSales.Any())
            {
                throw new InvalidOperationException("Cannot delete product. This product has sales records linked to existing sessions. Please delete the sessions first, then try again.");
            }
            
            // If all sales are orphaned (SessionId is null), we can delete them
            var orphanedSales = productSales.Where(s => s.SessionId == null).ToList();
            foreach (var sale in orphanedSales)
            {
                await _saleRepository.DeleteAsync(sale.Id);
            }
        }

        try
        {
            return await _productRepository.DeleteAsync(id);
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Failed to delete product: {ex.Message}");
        }
    }

    public async Task<bool> ForceDeleteProductAsync(int id)
    {
        try
        {
            // Delete all sales records for this product (including orphaned ones)
            await _saleRepository.DeleteByProductIdAsync(id);
            
            // Now delete the product
            return await _productRepository.DeleteAsync(id);
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Failed to force delete product: {ex.Message}");
        }
    }

    public async Task<bool> AddStockAsync(AddStockDto addStockDto)
    {
        var product = await _productRepository.GetByIdAsync(addStockDto.ProductId);
        if (product == null) return false;

        // Update buy price if provided
        if (addStockDto.NewBuyPrice.HasValue)
        {
            product.BuyPrice = addStockDto.NewBuyPrice.Value;
            await _productRepository.UpdateAsync(product);
        }

        return await _productRepository.UpdateStockAsync(addStockDto.ProductId, addStockDto.Quantity);
    }
}
