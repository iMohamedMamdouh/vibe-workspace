using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Core.Models;
using VibeWorkspace.Infrastructure.Data;
using BCrypt.Net;

namespace VibeWorkspace.API;

public static class SeedData
{
    public static async Task Initialize(IServiceProvider serviceProvider)
    {
        using var context = serviceProvider.GetRequiredService<VibeWorkspaceDbContext>();

        // Ensure database is created
        await context.Database.EnsureCreatedAsync();

        // Seed Users
        if (!await context.Users.AnyAsync())
        {
            var users = new[]
            {
                new User
                {
                    Username = "admin",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                    Role = "Admin",
                    CreatedDate = DateTime.Now
                },
                new User
                {
                    Username = "staff",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("staff123"),
                    Role = "Staff",
                    CreatedDate = DateTime.Now
                }
            };

            await context.Users.AddRangeAsync(users);
        }

        // Seed Settings
        if (!await context.Settings.AnyAsync())
        {
            var settings = new Settings
            {
                HourlyRate = 15.0m, // Legacy field
                FirstHourPrice = 10.0m,
                SecondHourPrice = 10.0m,
                SubsequentHourPrice = 5.0m,
                TaxPercentage = 0.0m,
                WorkspaceName = "Vibe Workspace",
                LastUpdated = DateTime.Now
            };

            await context.Settings.AddAsync(settings);
        }

        // Seed Products - Keep some basic coffee corner items for initial setup
        if (!await context.Products.AnyAsync())
        {
            var products = new[]
            {
                new Product
                {
                    Name = "Nescafe Classic",
                    Category = "Coffee",
                    BuyPrice = 3.0m,
                    SellPrice = 5.0m,
                    StockQuantity = 0, // Start with 0 stock
                    CreatedDate = DateTime.Now
                },
                new Product
                {
                    Name = "Tea Bags",
                    Category = "Tea",
                    BuyPrice = 2.0m,
                    SellPrice = 3.5m,
                    StockQuantity = 0, // Start with 0 stock
                    CreatedDate = DateTime.Now
                },
                new Product
                {
                    Name = "Water Bottle",
                    Category = "Beverages",
                    BuyPrice = 1.0m,
                    SellPrice = 2.0m,
                    StockQuantity = 0, // Start with 0 stock
                    CreatedDate = DateTime.Now
                }
            };

            await context.Products.AddRangeAsync(products);
        }

        // Seed Expense Categories
        if (!await context.ExpenseCategories.AnyAsync())
        {
            var categories = new[]
            {
                new ExpenseCategory { Name = "Rent", CreatedDate = DateTime.Now },
                new ExpenseCategory { Name = "Electricity Bill", CreatedDate = DateTime.Now },
                new ExpenseCategory { Name = "Internet Bill", CreatedDate = DateTime.Now },
                new ExpenseCategory { Name = "Supplies", CreatedDate = DateTime.Now },
                new ExpenseCategory { Name = "Maintenance", CreatedDate = DateTime.Now },
                new ExpenseCategory { Name = "Others", CreatedDate = DateTime.Now }
            };

            await context.ExpenseCategories.AddRangeAsync(categories);
        }

        // Seed Students - Removed sample data for production use
        // Students will be added manually by admin users

        await context.SaveChangesAsync();
    }
}
