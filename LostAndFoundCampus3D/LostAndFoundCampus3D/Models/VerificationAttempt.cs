namespace LostAndFoundCampus3D.Models
{
    public class VerificationAttempt
    {
        public int Id { get; set; }
        public int ItemId { get; set; }
        public LostFoundItem? Item { get; set; }

        public int UserId { get; set; }
        public User? User { get; set; }

        public bool IsSuccess { get; set; }
        public DateTime AttemptedAt { get; set; } = DateTime.UtcNow;
    }
}