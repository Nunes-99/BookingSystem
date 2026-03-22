using System.Net;
using System.Text.Json;
using BookingSystem.Core.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace BookingSystem.API.Middlewares;
public class ErrorHandlingMiddleware
{
    private readonly RequestDelegate _next;
    public ErrorHandlingMiddleware(RequestDelegate next) { _next = next; }
    public async Task InvokeAsync(HttpContext context)
    {
        try { await _next(context); }
        catch (Exception ex) { Console.WriteLine($"[ERROR] {ex.GetType().Name}: {ex.Message}\n{ex.StackTrace}"); await HandleExceptionAsync(context, ex); }
    }
    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, message) = exception switch
        {
            DomainException e => (HttpStatusCode.BadRequest, e.Message),
            NotFoundException e => (HttpStatusCode.NotFound, e.Message),
            UnauthorizedAccessException e => (HttpStatusCode.Unauthorized, e.Message),
            ArgumentException e => (HttpStatusCode.BadRequest, e.Message),
            DbUpdateException e => (HttpStatusCode.Conflict, "Violação de restrição de dados. Verifique se não há duplicidade."),
            _ => (HttpStatusCode.InternalServerError, "Ocorreu um erro interno.")
        };
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;
        await context.Response.WriteAsync(JsonSerializer.Serialize(new { error = message }));
    }
}
