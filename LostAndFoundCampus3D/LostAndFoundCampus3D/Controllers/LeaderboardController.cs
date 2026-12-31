using LostAndFoundCampus3D.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LostAndFoundCampus3D.Controllers
{
    public class LeaderboardController : Controller
    {
        private readonly AppDbContext _context;

        public LeaderboardController(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            var topHeroes = await _context.Users
                .OrderByDescending(u => u.HeroPoints)
                .ThenBy(u => u.FullName)
                .Take(20)
                .ToListAsync();

            return View(topHeroes);
        }
    }
}