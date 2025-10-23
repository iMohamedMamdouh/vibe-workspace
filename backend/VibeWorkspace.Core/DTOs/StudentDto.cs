namespace VibeWorkspace.Core.DTOs;

public class StudentDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string College { get; set; } = string.Empty;
    public DateTime JoinDate { get; set; }
    public int TotalSessions { get; set; }
    public decimal TotalSpent { get; set; }
}

public class CreateStudentDto
{
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string College { get; set; } = string.Empty;
}

public class UpdateStudentDto
{
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string College { get; set; } = string.Empty;
}
