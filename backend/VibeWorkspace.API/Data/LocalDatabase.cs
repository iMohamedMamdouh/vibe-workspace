using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using VibeWorkspace.Infrastructure.Data;

namespace VibeWorkspace.API;

/// <summary>
/// Where the local SQLite database lives, and its automatic backups.
/// By default: Documents\VibeWorkspace\vibeworkspace.db (outside the app folder, so it
/// survives updating, moving or re-downloading the app). Override with "Database:DataFolder".
/// </summary>
public static class LocalDatabase
{
    public const string FileName = "vibeworkspace.db";

    public static string GetDataFolder(IConfiguration configuration)
    {
        var folder = configuration["Database:DataFolder"];
        if (string.IsNullOrWhiteSpace(folder))
        {
            var documents = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
            if (string.IsNullOrWhiteSpace(documents))
            {
                documents = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            }
            folder = Path.Combine(documents, "VibeWorkspace");
        }

        folder = Path.GetFullPath(Environment.ExpandEnvironmentVariables(folder));
        Directory.CreateDirectory(folder);
        return folder;
    }

    public static string GetConnectionString(IConfiguration configuration)
        => new SqliteConnectionStringBuilder
        {
            DataSource = Path.Combine(GetDataFolder(configuration), FileName),
            ForeignKeys = true,
        }.ToString();

    /// <summary>
    /// Copies the live database into the Backups folder (safe while the app is running,
    /// via SQLite's online backup API) and keeps the newest <paramref name="keep"/> copies.
    /// </summary>
    public static string? Backup(IConfiguration configuration, ILogger logger, int keep)
    {
        var dataFolder = GetDataFolder(configuration);
        var dbPath = Path.Combine(dataFolder, FileName);
        if (!File.Exists(dbPath))
        {
            return null;
        }

        var backupFolder = Path.Combine(dataFolder, "Backups");
        Directory.CreateDirectory(backupFolder);
        var backupPath = Path.Combine(backupFolder, $"vibeworkspace_{DateTime.Now:yyyy-MM-dd_HH-mm-ss}.db");

        try
        {
            using (var source = new SqliteConnection(GetConnectionString(configuration)))
            using (var target = new SqliteConnection(new SqliteConnectionStringBuilder { DataSource = backupPath, Pooling = false }.ToString()))
            {
                source.Open();
                target.Open();
                source.BackupDatabase(target);
            }

            foreach (var old in new DirectoryInfo(backupFolder)
                         .GetFiles("vibeworkspace_*.db")
                         .OrderByDescending(f => f.Name)
                         .Skip(Math.Max(keep, 1)))
            {
                old.Delete();
            }

            logger.LogInformation("Database backup saved: {BackupPath}", backupPath);
            return backupPath;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Database backup failed");
            return null;
        }
    }

    /// <summary>
    /// One-time copy of all data from the old MySQL database into the new local database.
    /// Runs only when "Database:ImportFromMySql" is set and the local database has no data yet.
    /// IDs are kept as they were, so all links between records stay correct.
    /// </summary>
    public static async Task ImportFromMySqlIfRequested(
        VibeWorkspaceDbContext target, IConfiguration configuration, ILogger logger)
    {
        var mySqlConnection = configuration["Database:ImportFromMySql"];
        if (string.IsNullOrWhiteSpace(mySqlConnection))
        {
            return;
        }

        if (await target.Users.AnyAsync() || await target.Students.AnyAsync() || await target.Sessions.AnyAsync())
        {
            logger.LogInformation("Local database already has data; skipping MySQL import.");
            return;
        }

        logger.LogInformation("Importing data from MySQL into the local database...");

        var options = new DbContextOptionsBuilder<VibeWorkspaceDbContext>()
            .UseMySql(mySqlConnection, ServerVersion.AutoDetect(mySqlConnection))
            .ReplaceService<Microsoft.EntityFrameworkCore.Infrastructure.IModelCacheKeyFactory, ProviderAwareModelCacheKeyFactory>()
            .Options;

        await using var source = new VibeWorkspaceDbContext(options);
        await using var transaction = await target.Database.BeginTransactionAsync();

        // Parents before children, so foreign keys are satisfied.
        await Copy(source.Users, target, logger);
        await Copy(source.Settings, target, logger);
        await Copy(source.ExpenseCategories, target, logger);
        await Copy(source.Students, target, logger);
        await Copy(source.Products, target, logger);
        await Copy(source.Sessions, target, logger);
        await Copy(source.Sales, target, logger);
        await Copy(source.Expenses, target, logger);

        await transaction.CommitAsync();
        logger.LogInformation("MySQL import finished. You can now remove Database:ImportFromMySql from appsettings.json.");
    }

    private static async Task Copy<T>(DbSet<T> source, VibeWorkspaceDbContext target, ILogger logger) where T : class
    {
        var rows = await source.AsNoTracking().ToListAsync();
        if (rows.Count == 0)
        {
            return;
        }

        target.Set<T>().AddRange(rows);
        await target.SaveChangesAsync();
        target.ChangeTracker.Clear();
        logger.LogInformation("Imported {Count} {Table}", rows.Count, typeof(T).Name);
    }
}

/// <summary>Takes a backup of the local database every day while the app is running.</summary>
public class DailyBackupService : BackgroundService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<DailyBackupService> _logger;

    public DailyBackupService(IConfiguration configuration, ILogger<DailyBackupService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var keep = _configuration.GetValue("Database:BackupsToKeep", 60);
        using var timer = new PeriodicTimer(TimeSpan.FromHours(24));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            LocalDatabase.Backup(_configuration, _logger, keep);
        }
    }
}
