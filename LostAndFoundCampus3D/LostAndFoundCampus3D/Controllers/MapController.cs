using Microsoft.AspNetCore.Mvc;

namespace LostAndFoundCampus3D.Controllers
{
    public class MapController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}