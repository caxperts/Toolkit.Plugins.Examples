using Microsoft.Extensions.DependencyInjection;
using Toolkit.Plugins.Abstractions;

namespace Example.Permissions;

/// <summary>
/// The one <see cref="IToolkitPlugin"/> implementation in this assembly. The plugin registers no
/// services: its rights and roles come from plugin.json, and the host's permission check
/// (<c>IPermissionService</c>) needs no registration.
/// </summary>
public sealed class PermissionsPlugin : IToolkitPlugin
{
    /// <summary>Must equal plugin.json's id and the installed folder name.</summary>
    public const string PluginId = "permissions";

    public string Id => PluginId;

    public void ConfigureServices(IServiceCollection services, IPluginContext context)
    {
    }
}
