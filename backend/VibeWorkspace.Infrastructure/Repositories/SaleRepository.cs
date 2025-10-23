using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.Infrastructure.Repositories;

public class SaleRepository : ISaleRepository
{
    private readonly VibeWorkspaceDbContext _context;

    public SaleRepository(VibeWorkspaceDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Sale>> GetAllAsync()
    {
        return await _context.Sales
            .Include(s => s.Product)
            .Include(s => s.Session)
                .ThenInclude(session => session!.Student)
            .OrderByDescending(s => s.Date)
            .ToListAsync();
    }

    public async Task<Sale?> GetByIdAsync(int id)
    {
        return await _context.Sales
            .Include(s => s.Product)
            .Include(s => s.Session)
                .ThenInclude(session => session!.Student)
            .FirstOrDefaultAsync(s => s.Id == id);
    }

    public async Task<IEnumerable<Sale>> GetBySessionIdAsync(int sessionId)
    {
        return await _context.Sales
            .Include(s => s.Product)
            .Where(s => s.SessionId == sessionId)
            .ToListAsync();
    }

    public async Task<IEnumerable<Sale>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        // Ensure we're working with date-only comparisons
        var startDateOnly = startDate.Date;
        var endDateOnly = endDate.Date.AddDays(1).AddTicks(-1); // End of the day
        
        return await _context.Sales
            .Include(s => s.Product)
            .Include(s => s.Session)
                .ThenInclude(session => session!.Student)
            .Where(s => s.Date >= startDateOnly && s.Date <= endDateOnly)
            .OrderByDescending(s => s.Date)
            .ToListAsync();
    }

    public async Task<IEnumerable<Sale>> GetByProductIdAsync(int productId)
    {
        return await _context.Sales
            .Include(s => s.Session)
                .ThenInclude(session => session!.Student)
            .Where(s => s.ProductId == productId)
            .OrderByDescending(s => s.Date)
            .ToListAsync();
    }

    public async Task<Sale> CreateAsync(Sale sale)
    {
        sale.Date = DateTime.Now;
        _context.Sales.Add(sale);
        await _context.SaveChangesAsync();
        return sale;
    }

    public async Task<IEnumerable<Sale>> CreateBulkAsync(IEnumerable<Sale> sales)
    {
        var saleList = sales.ToList();
        foreach (var sale in saleList)
        {
            sale.Date = DateTime.Now;
        }
        
        _context.Sales.AddRange(saleList);
        await _context.SaveChangesAsync();
        return saleList;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var sale = await _context.Sales.FindAsync(id);
        if (sale == null) return false;

        _context.Sales.Remove(sale);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteByProductIdAsync(int productId)
    {
        var sales = await _context.Sales
            .Where(s => s.ProductId == productId)
            .ToListAsync();

        if (!sales.Any()) return true;

        _context.Sales.RemoveRange(sales);
        await _context.SaveChangesAsync();
        return true;
    }
}
