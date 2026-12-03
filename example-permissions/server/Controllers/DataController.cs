using Microsoft.AspNetCore.Mvc;
using Toolkit.Domain.Interfaces;
using Toolkit.Plugins.Abstractions;

namespace Example.Permissions.Controllers;

/// <summary>Body of <c>POST data</c>.</summary>
public sealed record SaveDataRequest(string? Message);

/// <summary>
/// Two endpoints, each gated on a different right this plugin declares in plugin.json
/// (<c>rights</c>). The host checks a plugin right as <c>{id}.{key}</c>, so the attribute names
/// <c>permissions.ReadData</c> and <c>permissions.WriteData</c>.
/// </summary>
/// <remarks>
/// <para>
/// Who holds which right is set in plugin.json (<c>roles</c>): <c>Viewer</c> grants ReadData,
/// <c>Editor</c> grants both. An administrator maps Keycloak groups to these roles on
/// Administration → General → Permissions. The Toolkit Admin role holds every plugin right.
/// </para>
/// <para>
/// No <c>[Authorize]</c> here: the host's route convention adds it and maps this controller to
/// <c>api/plugins/permissions/data</c>. <c>[RequireRight]</c> then answers 403 to a signed-in user
/// without the right. The frontend hides what the user may not do, but only this check protects
/// the data.
/// </para>
/// </remarks>
[ApiController]
[Route("data")]
public sealed class DataController : ControllerBase
{
    public const string ReadData = PermissionsPlugin.PluginId + ".ReadData";
    public const string WriteData = PermissionsPlugin.PluginId + ".WriteData";

    /// <summary>Needs <c>permissions.ReadData</c> (roles Viewer and Editor).</summary>
    [HttpGet]
    [RequireRight(ReadData)]
    public IActionResult Get([FromServices] ICurrentUser currentUser) =>
        Ok(new { data = new { message = "You may read this data.", email = currentUser.Email } });

    /// <summary>
    /// Needs <c>permissions.WriteData</c> (role Editor only). Nothing is stored: the example only
    /// shows the gate. A real plugin writes to its own schema, see example-hello.
    /// </summary>
    [HttpPost]
    [RequireRight(WriteData)]
    public IActionResult Save([FromBody] SaveDataRequest request)
    {
        var message = request.Message?.Trim();
        if (string.IsNullOrEmpty(message) || message.Length > 400)
            return BadRequest(new { error = "Message must be 1 to 400 characters." });

        return Ok(new { data = new { message } });
    }
}
