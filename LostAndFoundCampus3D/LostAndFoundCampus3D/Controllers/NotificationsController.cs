using LostAndFoundCampus3D.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LostAndFoundCampus3D.Controllers
{
    public class NotificationsController : Controller
    {
        private readonly AppDbContext _context;

        public NotificationsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: /Notifications
        public async Task<IActionResult> Index()
        {
            int currentUserId = HttpContext.Session.GetInt32("UserId") ?? 1;

            var notifications = await _context.Notifications
                .Where(n => n.UserId == currentUserId)
                .OrderByDescending(n => n.CreatedAt)
                .ToListAsync();

            return View(notifications);
        }

        // POST: /Notifications/MarkAsRead/5
        [HttpPost]
        public async Task<IActionResult> MarkAsRead(int id, int? redirectItemId)
        {
            var noti = await _context.Notifications.FindAsync(id);
            if (noti != null && !noti.IsRead)
            {
                noti.IsRead = true;
                await _context.SaveChangesAsync();
            }

            if (redirectItemId.HasValue)
            {
                return RedirectToAction("Details", "Items", new { id = redirectItemId.Value });
            }

            return RedirectToAction(nameof(Index));
        }

        // POST: /Notifications/MarkAllRead
        [HttpPost]
        public async Task<IActionResult> MarkAllRead()
        {
            int currentUserId = HttpContext.Session.GetInt32("UserId") ?? 1;

            var unread = await _context.Notifications
                .Where(n => n.UserId == currentUserId && !n.IsRead)
                .ToListAsync();

            foreach (var n in unread)
            {
                n.IsRead = true;
            }

            await _context.SaveChangesAsync();
            TempData["Success"] = "Đã đánh dấu đọc tất cả thông báo.";
            return RedirectToAction(nameof(Index));
        }
    }
}