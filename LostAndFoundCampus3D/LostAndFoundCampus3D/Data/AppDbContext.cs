using LostAndFoundCampus3D.Models;
using Microsoft.EntityFrameworkCore;

namespace LostAndFoundCampus3D.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users => Set<User>();
        public DbSet<LostFoundItem> LostFoundItems => Set<LostFoundItem>();
        public DbSet<VerificationAttempt> VerificationAttempts => Set<VerificationAttempt>();
        public DbSet<Notification> Notifications => Set<Notification>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<VerificationAttempt>()
                .HasOne(v => v.Item)
                .WithMany()
                .HasForeignKey(v => v.ItemId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<VerificationAttempt>()
                .HasOne(v => v.User)
                .WithMany()
                .HasForeignKey(v => v.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}