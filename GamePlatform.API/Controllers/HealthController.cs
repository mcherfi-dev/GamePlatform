using Microsoft.AspNetCore.Mvc;

namespace GamePlatform.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        [HttpGet]
        public ActionResult<string> GetHealth()
        {
            return Ok("API is running!");
        }
    }
}
