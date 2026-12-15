using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using VibeWorkspace.Core.Models;

namespace VibeWorkspace.Infrastructure.Data;

public class VibeWorkspaceDbContext : DbContext
{
    public VibeWorkspaceDbContext(DbContextOptions<VibeWorkspaceDbContext> options) : base(options)
    {
    }

    public DbSet<Student> Students { get; set; }
    public DbSet<Session> Sessions { get; set; }
    public DbSet<Product> Products { get; set; }
    public DbSet<Sale> Sales { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Settings> Settings { get; set; }
    public DbSet<Expense> Expenses { get; set; }
    public DbSet<ExpenseCategory> ExpenseCategories { get; set; }

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);

        // SQLite has no native decimal type, and EF Core cannot run SUM/ORDER BY/comparisons
        // on decimals stored as text. Store money values as REAL there; amounts have 2 decimals,
        // so double precision is more than enough.
        if (Database.IsSqlite())
        {
            configurationBuilder.Properties<decimal>().HaveConversion<double>();
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Student configuration
        modelBuilder.Entity<Student>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Phone).IsRequired().HasMaxLength(20);
            entity.Property(e => e.College).HasMaxLength(100);
            entity.Property(e => e.JoinDate);
            
            entity.HasIndex(e => e.Phone).IsUnique();
        });

        // Session configuration
        modelBuilder.Entity<Session>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.StudyCost).HasPrecision(10, 2);
            entity.Property(e => e.StudyCostNote);
            entity.Property(e => e.TotalCost).HasPrecision(10, 2);
            entity.Property(e => e.Date);
            
            entity.HasOne(e => e.Student)
                  .WithMany(s => s.Sessions)
                  .HasForeignKey(e => e.StudentId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Product configuration
        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Category).HasMaxLength(50);
            entity.Property(e => e.BuyPrice).HasPrecision(10, 2);
            entity.Property(e => e.SellPrice).HasPrecision(10, 2);
            entity.Property(e => e.CreatedDate);
            
            entity.HasIndex(e => e.Name).IsUnique();
        });

        // Sale configuration
        modelBuilder.Entity<Sale>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.TotalSellAmount).HasPrecision(10, 2);
            entity.Property(e => e.TotalBuyAmount).HasPrecision(10, 2);
            entity.Property(e => e.Profit).HasPrecision(10, 2);
            entity.Property(e => e.Date);
            
            entity.HasOne(e => e.Product)
                  .WithMany(p => p.Sales)
                  .HasForeignKey(e => e.ProductId)
                  .OnDelete(DeleteBehavior.Restrict);
                  
            entity.HasOne(e => e.Session)
                  .WithMany(s => s.Sales)
                  .HasForeignKey(e => e.SessionId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // User configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Username).IsRequired().HasMaxLength(50);
            entity.Property(e => e.PasswordHash).IsRequired();
            entity.Property(e => e.Role).IsRequired().HasMaxLength(20);
            entity.Property(e => e.CreatedDate);
            
            entity.HasIndex(e => e.Username).IsUnique();
        });

        // Settings configuration
        modelBuilder.Entity<Settings>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.HourlyRate).HasPrecision(10, 2);
            entity.Property(e => e.FirstHourPrice).HasPrecision(10, 2);
            entity.Property(e => e.SecondHourPrice).HasPrecision(10, 2);
            entity.Property(e => e.SubsequentHourPrice).HasPrecision(10, 2);
            entity.Property(e => e.TaxPercentage).HasPrecision(5, 2);
            entity.Property(e => e.WorkspaceName).HasMaxLength(100);
            entity.Property(e => e.LastUpdated);
        });

        // ExpenseCategory configuration
        modelBuilder.Entity<ExpenseCategory>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.CreatedDate);
            
            entity.HasIndex(e => e.Name).IsUnique();
        });

        // Expense configuration
        modelBuilder.Entity<Expense>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Description).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Amount).HasPrecision(10, 2);
            entity.Property(e => e.Date);
            entity.Property(e => e.Notes).HasMaxLength(500);
            entity.Property(e => e.CreatedDate);
            
            entity.HasOne(e => e.Category)
                  .WithMany()
                  .HasForeignKey(e => e.CategoryId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
    }
}

/// <summary>
/// The model differs per database provider (see ConfigureConventions), so the cached model
/// must be keyed by provider too: the app can open SQLite and MySQL contexts in one run
/// (one-time import of old MySQL data).
/// </summary>
public class ProviderAwareModelCacheKeyFactory : IModelCacheKeyFactory
{
    public object Create(DbContext context, bool designTime)
        => (context.GetType(), context.Database.ProviderName, designTime);
}
