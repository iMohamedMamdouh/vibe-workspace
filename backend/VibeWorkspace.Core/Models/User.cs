namespace VibeWorkspace.Core.Models;

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Staff"; // Admin or Staff
    public DateTime CreatedDate { get; set; }
    public DateTime? LastLogin { get; set; }
}
