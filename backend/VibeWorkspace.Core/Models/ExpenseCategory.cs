using System.ComponentModel.DataAnnotations;

namespace VibeWorkspace.Core.Models
{
    public class ExpenseCategory
    {
        public int Id { get; set; }
        
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        
        public DateTime CreatedDate { get; set; } = DateTime.Now;
    }
}
