using System.Net;
using System.Net.Http.Json;
using LayoutLab.Api.Contracts;

namespace LayoutLab.Api.Tests;

public class TemplateEndpointsTests : IClassFixture<TestAppFactory>
{
    private readonly HttpClient _client;

    public TemplateEndpointsTests(TestAppFactory factory) => _client = factory.CreateClient();

    private static SaveTemplateRequest ValidRequest(string name) =>
        new(name, """{"schemaVersion":1,"widgets":[],"layouts":{"lg":[]}}""");

    [Fact]
    public async Task Create_then_get_roundtrips_the_template()
    {
        var created = await Create("roundtrip");

        var fetched = await _client.GetFromJsonAsync<TemplateDto>($"/api/templates/{created.Id}");

        Assert.NotNull(fetched);
        Assert.Equal("roundtrip", fetched.Name);
        Assert.Equal(ValidRequest("roundtrip").LayoutJson, fetched.LayoutJson);
    }

    [Fact]
    public async Task List_returns_summaries_without_layout_bodies()
    {
        await Create("list-me");

        var summaries = await _client.GetFromJsonAsync<List<TemplateSummaryDto>>("/api/templates");

        Assert.NotNull(summaries);
        Assert.Contains(summaries, s => s.Name == "list-me");
    }

    [Fact]
    public async Task Duplicate_name_returns_conflict()
    {
        await Create("dup");

        var response = await _client.PostAsJsonAsync("/api/templates", ValidRequest("dup"));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Missing_template_returns_not_found()
    {
        var response = await _client.GetAsync("/api/templates/99999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Update_changes_name_and_json()
    {
        var created = await Create("before");

        var response = await _client.PutAsJsonAsync($"/api/templates/{created.Id}",
            new SaveTemplateRequest("after", """{"schemaVersion":1,"changed":true}"""));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var updated = await response.Content.ReadFromJsonAsync<TemplateDto>();
        Assert.NotNull(updated);
        Assert.Equal("after", updated.Name);
        Assert.Contains("changed", updated.LayoutJson);
    }

    [Fact]
    public async Task Delete_removes_the_template()
    {
        var created = await Create("doomed");

        var delete = await _client.DeleteAsync($"/api/templates/{created.Id}");
        var getAfter = await _client.GetAsync($"/api/templates/{created.Id}");

        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, getAfter.StatusCode);
    }

    [Theory]
    [InlineData(null, "{}")]
    [InlineData("", "{}")]
    [InlineData("valid-name", null)]
    [InlineData("valid-name", "not json at all")]
    public async Task Invalid_request_returns_bad_request(string? name, string? layoutJson)
    {
        var response = await _client.PostAsJsonAsync("/api/templates",
            new SaveTemplateRequest(name, layoutJson));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private async Task<TemplateDto> Create(string name)
    {
        var response = await _client.PostAsJsonAsync("/api/templates", ValidRequest(name));
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<TemplateDto>())!;
    }
}
