using AutoMapper;
using VibeWorkspace.Core.DTOs;
using VibeWorkspace.Core.Interfaces;
using VibeWorkspace.Core.Models;

namespace VibeWorkspace.API.Services;

public class SessionService : ISessionService
{
    private readonly ISessionRepository _sessionRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IProductRepository _productRepository;
    private readonly ISaleRepository _saleRepository;
    private readonly ISettingsRepository _settingsRepository;
    private readonly IMapper _mapper;

    public SessionService(
        ISessionRepository sessionRepository,
        IStudentRepository studentRepository,
        IProductRepository productRepository,
        ISaleRepository saleRepository,
        ISettingsRepository settingsRepository,
        IMapper mapper)
    {
        _sessionRepository = sessionRepository;
        _studentRepository = studentRepository;
        _productRepository = productRepository;
        _saleRepository = saleRepository;
        _settingsRepository = settingsRepository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<SessionDto>> GetAllSessionsAsync()
    {
        var sessions = await _sessionRepository.GetAllAsync();
        return _mapper.Map<IEnumerable<SessionDto>>(sessions);
    }

    public async Task<SessionDto?> GetSessionByIdAsync(int id)
    {
        var session = await _sessionRepository.GetByIdAsync(id);
        return session == null ? null : _mapper.Map<SessionDto>(session);
    }

    public async Task<IEnumerable<SessionDto>> GetActiveSessionsAsync()
    {
        var sessions = await _sessionRepository.GetActiveSessionsAsync();
        return _mapper.Map<IEnumerable<SessionDto>>(sessions);
    }

    public async Task<IEnumerable<SessionDto>> GetSessionsByStudentIdAsync(int studentId)
    {
        var sessions = await _sessionRepository.GetByStudentIdAsync(studentId);
        return _mapper.Map<IEnumerable<SessionDto>>(sessions);
    }

    public async Task<SessionDto> StartSessionAsync(StartSessionDto startSessionDto)
    {
        // Check if student already has an active session
        var existingSession = await _sessionRepository.GetActiveSessionByStudentIdAsync(startSessionDto.StudentId);
        if (existingSession != null)
        {
            throw new InvalidOperationException("Student already has an active session");
        }

        var session = new Session
        {
            StudentId = startSessionDto.StudentId,
            StartTime = DateTime.Now,
            IsActive = true,
            Date = DateTime.Now.Date
        };

        var createdSession = await _sessionRepository.CreateAsync(session);
        return _mapper.Map<SessionDto>(createdSession);
    }

    public async Task<SessionDto?> EndSessionAsync(EndSessionDto endSessionDto)
    {
        var session = await _sessionRepository.GetByIdAsync(endSessionDto.SessionId);
        if (session == null || !session.IsActive) return null;

        var settings = await _settingsRepository.GetSettingsAsync();
        var endTime = DateTime.Now;
        var duration = endTime - session.StartTime;
        var studyCost = CalculateStudySessionPrice(duration, settings.FirstHourPrice, settings.SecondHourPrice, settings.SubsequentHourPrice);

        session.EndTime = endTime;
        session.DurationHours = duration.TotalHours;
        session.StudyCost = studyCost;
        session.IsActive = false;

        decimal totalPurchaseCost = 0;

        // Process purchases if any
        if (endSessionDto.Purchases.Any())
        {
            var sales = new List<Sale>();
            
            foreach (var purchase in endSessionDto.Purchases)
            {
                var product = await _productRepository.GetByIdAsync(purchase.ProductId);
                if (product == null || product.StockQuantity < purchase.Quantity)
                {
                    throw new InvalidOperationException($"Insufficient stock for product {purchase.ProductId}");
                }

                var sale = new Sale
                {
                    ProductId = purchase.ProductId,
                    SessionId = session.Id,
                    Quantity = purchase.Quantity,
                    TotalSellAmount = product.SellPrice * purchase.Quantity,
                    TotalBuyAmount = product.BuyPrice * purchase.Quantity,
                    Profit = (product.SellPrice - product.BuyPrice) * purchase.Quantity
                };

                sales.Add(sale);
                totalPurchaseCost += sale.TotalSellAmount;

                // Update stock
                await _productRepository.UpdateStockAsync(product.Id, -purchase.Quantity);
            }

            await _saleRepository.CreateBulkAsync(sales);
        }

        session.TotalCost = studyCost + totalPurchaseCost;
        var updatedSession = await _sessionRepository.UpdateAsync(session);
        
        return _mapper.Map<SessionDto>(updatedSession);
    }

    public async Task<IEnumerable<SessionDto>> GetSessionsByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        var sessions = await _sessionRepository.GetByDateRangeAsync(startDate, endDate);
        return _mapper.Map<IEnumerable<SessionDto>>(sessions);
    }

    public async Task<SessionDto?> UpdateSessionStudyCostAsync(int sessionId, decimal studyCost, string? note)
    {
        var session = await _sessionRepository.GetByIdAsync(sessionId);
        if (session == null)
        {
            return null;
        }

        // Adjust total cost by replacing old study cost with new one
        var coffeeCost = session.TotalCost - session.StudyCost;
        session.StudyCost = studyCost;
        session.TotalCost = studyCost + coffeeCost;
        session.StudyCostNote = note;

        var updated = await _sessionRepository.UpdateAsync(session);
        return _mapper.Map<SessionDto>(updated);
    }

    private decimal CalculateStudySessionPrice(TimeSpan duration, decimal firstHourPrice, decimal secondHourPrice, decimal subsequentHourPrice)
    {
        double totalHours = duration.TotalHours;

        // First hour
        if (totalHours <= 1)
            return firstHourPrice;

        decimal totalPrice = firstHourPrice;
        double remainingHours = totalHours - 1;

        // Second hour
        if (remainingHours <= 0.166) // up to 10 minutes (10/60 = 0.166)
            return totalPrice;
        else if (remainingHours <= 0.583) // between 10–35 minutes (35/60 = 0.583)
            totalPrice += secondHourPrice / 2;
        else
            totalPrice += secondHourPrice;

        // For hours beyond the second
        double extraHours = remainingHours - 1;
        if (extraHours > 0)
        {
            int fullHours = (int)Math.Floor(extraHours);
            totalPrice += fullHours * subsequentHourPrice;

            double extraFraction = extraHours - fullHours;
            if (extraFraction > 0.166 && extraFraction <= 0.583)
                totalPrice += subsequentHourPrice / 2;
            else if (extraFraction > 0.583)
                totalPrice += subsequentHourPrice;
        }

        return totalPrice;
    }

    public async Task<bool> DeleteSessionAsync(int id)
    {
        var session = await _sessionRepository.GetByIdAsync(id);
        if (session == null) return false;

        // If session has sales, we need to restore the product stock first
        if (session.Sales.Any())
        {
            foreach (var sale in session.Sales)
            {
                // Restore stock quantity
                await _productRepository.UpdateStockAsync(sale.ProductId, sale.Quantity);
            }
        }

        // Delete the session - this will cascade delete the sales due to foreign key constraint
        return await _sessionRepository.DeleteAsync(id);
    }
}
