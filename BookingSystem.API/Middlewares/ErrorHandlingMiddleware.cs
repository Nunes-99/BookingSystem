using System.Net;
using System.Text.Json;
using BookingSystem.Core.Exceptions;

namespace BookingSystem.API.Middlewares;
public class ErrorHandlingMiddleware
{
    private readonly RequestDelegate _next;
    public ErrorHandlingMiddleware(RequestDelegate next) { _next = next; }
    public async Task InvokeAsync(HttpContext context)
    {
        try { await _next(context); }
        catch (Exception ex) { await HandleExceptionAsync(context, ex); }
    }
    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, message) = exception switch
        {
            DomainException e => (HttpStatusCode.BadRequest, e.Message),
            NotFoundException e => (HttpStatusCode.NotFound, e.Message),
            _ => (HttpStatusCode.InternalServerError, "Ocorreu um erro interno.")
        };
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;
        await context.Response.WriteAsync(JsonSerializer.Serialize(new { error = message }));
    }
}
