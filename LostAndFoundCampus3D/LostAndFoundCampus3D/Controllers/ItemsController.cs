using LostAndFoundCampus3D.Data;
using LostAndFoundCampus3D.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LostAndFoundCampus3D.Controllers
{
    public class ItemsController : Controller
    {
        private readonly AppDbContext _context;

        public ItemsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: /Items (Có tìm kiếm & lọc LOST/FOUND, danh mục, tòa nhà)
        public async Task<IActionResult> Index(string? search, string? type, string? category, string? building)
        {
            var query = _context.LostFoundItems
                .Include(i => i.User)
                .Where(i => i.Status == "OPEN")
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(i => i.Title.Contains(search) || i.Description.Contains(search));
            }
            if (!string.IsNullOrWhiteSpace(type))
            {
                query = query.Where(i => i.Type == type);
            }
            if (!string.IsNullOrWhiteSpace(category))
            {
                query = query.Where(i => i.Category == category);
            }
            if (!string.IsNullOrWhiteSpace(building))
            {
                query = query.Where(i => i.Building == building);
            }

            ViewBag.Search = search;
            ViewBag.Type = type;
            ViewBag.Category = category;
            ViewBag.Building = building;

            var items = await query.OrderByDescending(i => i.CreatedAt).ToListAsync();
            return View(items);
        }

        // GET: /Items/Create (Nhận sẵn tọa độ từ Bản đồ 3D qua URL query)
        [HttpGet]
        public IActionResult Create(string? building, int? floor, double? posX, double? posY, double? posZ)
        {
            var model = new LostFoundItem
            {
                Building = building ?? string.Empty,
                Floor = floor ?? 1,
                PosX = posX ?? 0,
                PosY = posY ?? 0,
                PosZ = posZ ?? 0
            };
            return View(model);
        }

        // POST: /Items/Create
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(LostFoundItem item, string secretAnswer)
        {
            // Lấy UserId từ Session; nếu chưa có AuthController thì tạm dùng UserId = 1 để test
            int currentUserId = HttpContext.Session.GetInt32("UserId") ?? 1;

            item.UserId = currentUserId;
            item.Status = "OPEN";
            item.CreatedAt = DateTime.UtcNow;

            // Tạm lưu hash câu trả lời (sau khi Đạt xong service xác minh sẽ gọi chung hàm băm)
            item.SecretAnswerHash = secretAnswer?.Trim().ToLower() ?? string.Empty;

            _context.LostFoundItems.Add(item);
            await _context.SaveChangesAsync();

            TempData["Success"] = "Đăng bài thành công!";
            return RedirectToAction(nameof(Details), new { id = item.Id });
        }

        // GET: /Items/Details/5
        public async Task<IActionResult> Details(int id)
        {
            var item = await _context.LostFoundItems
                .Include(i => i.User)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (item == null) return NotFound();

            int currentUserId = HttpContext.Session.GetInt32("UserId") ?? 1;

            // Đếm số lần đã thử trả lời câu hỏi bí mật của user hiện tại
            var attempts = await _context.VerificationAttempts
                .Where(v => v.ItemId == id && v.UserId == currentUserId)
                .ToListAsync();

            ViewBag.AttemptsUsed = attempts.Count;
            ViewBag.IsVerified = attempts.Any(v => v.IsSuccess);
            ViewBag.IsOwner = (item.UserId == currentUserId);

            return View(item);
        }
    }
}