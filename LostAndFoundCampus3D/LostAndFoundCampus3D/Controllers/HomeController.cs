using LostAndFoundCampus3D.Data;
using LostAndFoundCampus3D.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics;

namespace LostAndFoundCampus3D.Controllers
{
    public class HomeController : Controller
    {
        private readonly AppDbContext _context;
        public HomeController(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            ViewBag.TotalLost = await _context.LostFoundItems.CountAsync(i => i.Type == "LOST" && i.Status == "OPEN");
            ViewBag.TotalFound = await _context.LostFoundItems.CountAsync(i => i.Type == "FOUND" && i.Status == "OPEN");
            ViewBag.TotalResolved = await _context.LostFoundItems.CountAsync(i => i.Status == "RESOLVED");
            ViewBag.TotalUsers = await _context.Users.CountAsync();

            var recentItems = await _context.LostFoundItems
                .Where(i => i.Status == "OPEN")
                .OrderByDescending(i => i.CreatedAt)
                .Take(3)
                .ToListAsync();

            return View(recentItems);
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }
    }
}