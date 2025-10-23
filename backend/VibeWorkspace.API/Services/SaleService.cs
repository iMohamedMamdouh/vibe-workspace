using AutoMapper;
using VibeWorkspace.Core.DTOs;
using VibeWorkspace.Core.Interfaces;

namespace VibeWorkspace.API.Services;

public class SaleService : ISaleService
{
    private readonly ISaleRepository _saleRepository;
    private readonly IMapper _mapper;

    public SaleService(ISaleRepository saleRepository, IMapper mapper)
    {
        _saleRepository = saleRepository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<SaleDto>> GetAllSalesAsync()
    {
        var sales = await _saleRepository.GetAllAsync();
        return _mapper.Map<IEnumerable<SaleDto>>(sales);
    }

    public async Task<IEnumerable<SaleDto>> GetSalesByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        var sales = await _saleRepository.GetByDateRangeAsync(startDate, endDate);
        return _mapper.Map<IEnumerable<SaleDto>>(sales);
    }

    public async Task<IEnumerable<SaleDto>> GetSalesByProductIdAsync(int productId)
    {
        var sales = await _saleRepository.GetByProductIdAsync(productId);
        return _mapper.Map<IEnumerable<SaleDto>>(sales);
    }
}
