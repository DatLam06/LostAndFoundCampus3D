using LostAndFoundCampus3D.Models;
using Microsoft.AspNetCore.Identity;

namespace LostAndFoundCampus3D.Data
{
    public static class DbInitializer
    {
        public static void Seed(AppDbContext db)
        {
            if (db.Users.Any()) return;

            var hasher = new PasswordHasher<User>();

            var users = new List<User>
            {
                new()
                {
                    FullName = "Lam Dat",
                    Email = "dat@abc.edu.vn",
                    ContactInfo = "Zalo: 0901234561",
                    HeroPoints = 30
                },
                new()
                {
                    FullName = "Ta Duong",
                    Email = "duong@abc.edu.vn",
                    ContactInfo = "Zalo: 0901234562",
                    HeroPoints = 20
                },
                new()
                {
                    FullName = "Tran Dong",
                    Email = "dong@abc.edu.vn",
                    ContactInfo = "Zalo: 0901234563",
                    HeroPoints = 10
                }
            };

            foreach (var u in users)
                u.PasswordHash = hasher.HashPassword(u, "123456");

            db.Users.AddRange(users);
            db.SaveChanges();

            string HashAnswer(string ans) => hasher.HashPassword(null!, ans.Trim().ToLowerInvariant());

            var items = new List<LostFoundItem>
            {
                new()
                {
                    UserId = users[0].Id,
                    Title = "Ví da đen có thẻ sinh viên",
                    Description = "Ví da màu đen bị rơi gần cầu thang tầng 2 tòa A.",
                    Category = "Ví tiền",
                    Type = "LOST",
                    Status = "OPEN",
                    Building = "Tòa A",
                    Floor = 2,
                    PosX = 12.5, PosY = 4.0, PosZ = -5.2,
                    SecretQuestion = "Bên trong ví có bao nhiêu tờ tiền 50k?",
                    SecretAnswerHash = HashAnswer("2"),
                    CreatedAt = DateTime.UtcNow.AddHours(-5)
                },
                new()
                {
                    UserId = users[1].Id,
                    Title = "Nhặt được ví da màu đen",
                    Description = "Mình nhặt được một cái ví da đen ở hành lang tầng 2 tòa A.",
                    Category = "Ví tiền",
                    Type = "FOUND",
                    Status = "OPEN",
                    Building = "Tòa A",
                    Floor = 2,
                    PosX = 13.0, PosY = 4.0, PosZ = -4.8,
                    SecretQuestion = "Tên chủ thẻ sinh viên trong ví là gì?",
                    SecretAnswerHash = HashAnswer("dat"),
                    CreatedAt = DateTime.UtcNow.AddHours(-3)
                },
                new()
                {
                    UserId = users[2].Id,
                    Title = "Chìa khóa xe Honda AirBlade",
                    Description = "Mất chùm chìa khóa có móc khóa hình gấu ở bãi giữ xe.",
                    Category = "Chìa khóa",
                    Type = "LOST",
                    Status = "OPEN",
                    Building = "Bãi xe B",
                    Floor = 1,
                    PosX = -8.0, PosY = 0.5, PosZ = 14.0,
                    SecretQuestion = "Móc khóa hình gấu màu gì?",
                    SecretAnswerHash = HashAnswer("nau"),
                    CreatedAt = DateTime.UtcNow.AddHours(-12)
                },
                new()
                {
                    UserId = users[0].Id,
                    Title = "Tai nghe AirPods Pro",
                    Description = "Nhặt được hộp tai nghe màu trắng trên bàn số 4 thư viện.",
                    Category = "Thiết bị điện tử",
                    Type = "FOUND",
                    Status = "OPEN",
                    Building = "Thư viện",
                    Floor = 3,
                    PosX = 2.0, PosY = 8.0, PosZ = -12.0,
                    SecretQuestion = "Bên trong nắp hộp có dán sticker gì?",
                    SecretAnswerHash = HashAnswer("meo"),
                    CreatedAt = DateTime.UtcNow.AddDays(-1)
                },
                new()
                {
                    UserId = users[1].Id,
                    Title = "Bình nước Lock&Lock xanh dương",
                    Description = "Để quên bình nước ở phòng học C302 sau ca chiều.",
                    Category = "Đồ dùng cá nhân",
                    Type = "LOST",
                    Status = "OPEN",
                    Building = "Tòa C",
                    Floor = 3,
                    PosX = -15.0, PosY = 8.0, PosZ = -3.0,
                    SecretQuestion = "Trên nắp bình có chữ viết tắt gì?",
                    SecretAnswerHash = HashAnswer("td"),
                    CreatedAt = DateTime.UtcNow.AddHours(-20)
                },
                new()
                {
                    UserId = users[2].Id,
                    Title = "Thẻ sinh viên HUIT",
                    Description = "Nhặt được thẻ SV gần quầy nước căn tin.",
                    Category = "Giấy tờ / Thẻ",
                    Type = "FOUND",
                    Status = "OPEN",
                    Building = "Căn tin",
                    Floor = 1,
                    PosX = 5.5, PosY = 0.5, PosZ = 10.5,
                    SecretQuestion = "4 số cuối mã số sinh viên là gì?",
                    SecretAnswerHash = HashAnswer("1234"),
                    CreatedAt = DateTime.UtcNow.AddHours(-8)
                },
                new()
                {
                    UserId = users[0].Id,
                    Title = "Cục sạc laptop Dell 65W",
                    Description = "Bỏ quên cục sạc ở ổ cắm gần cửa sổ phòng lab B201.",
                    Category = "Thiết bị điện tử",
                    Type = "LOST",
                    Status = "OPEN",
                    Building = "Tòa B",
                    Floor = 2,
                    PosX = -3.5, PosY = 4.0, PosZ = 2.0,
                    SecretQuestion = "Dây sạc có quấn dây buộc màu gì?",
                    SecretAnswerHash = HashAnswer("do"),
                    CreatedAt = DateTime.UtcNow.AddDays(-2)
                },
                new()
                {
                    UserId = users[1].Id,
                    Title = "Áo khoác dù xám",
                    Description = "Nhặt được áo khoác để trên ghế đá sân trường.",
                    Category = "Trang phục",
                    Type = "FOUND",
                    Status = "OPEN",
                    Building = "Sân trường",
                    Floor = 1,
                    PosX = 0.0, PosY = 0.5, PosZ = 0.0,
                    SecretQuestion = "Trong túi áo có vật gì?",
                    SecretAnswerHash = HashAnswer("khau trang"),
                    CreatedAt = DateTime.UtcNow.AddHours(-6)
                }
            };

            db.LostFoundItems.AddRange(items);
            db.SaveChanges();
        }
    }
}