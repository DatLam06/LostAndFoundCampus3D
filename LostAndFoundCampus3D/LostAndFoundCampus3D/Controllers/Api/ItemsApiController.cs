using LostAndFoundCampus3D.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LostAndFoundCampus3D.Controllers.Api
{
    [Route("api/items")]
    [ApiController]
    public class ItemsApiController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ItemsApiController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetOpenItems()
        {
            var items = await _db.LostFoundItems
                .Where(i => i.Status == "OPEN")
                .OrderByDescending(i => i.CreatedAt)
                .Select(i => new
                {
                    i.Id,
                    i.Title,
                    i.Type,
                    i.Category,
                    i.Building,
                    i.Floor,
                    i.PosX,
                    i.PosY,
                    i.PosZ,
                    i.CreatedAt
                })
                .ToListAsync();

            return Ok(items);
        }
    }
}