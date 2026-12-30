namespace LostAndFoundCampus3D.Models
{
    public class LostFoundItem
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User? User { get; set; }

        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty; 
        public string Type { get; set; } = "LOST";           // "LOST" or "FOUND"
        public string Status { get; set; } = "OPEN";         // "OPEN" or "RESOLVED"

        public string Building { get; set; } = string.Empty;
        public int Floor { get; set; }
        public double PosX { get; set; }
        public double PosY { get; set; }
        public double PosZ { get; set; }

        public string SecretQuestion { get; set; } = string.Empty;
        public string SecretAnswerHash { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}