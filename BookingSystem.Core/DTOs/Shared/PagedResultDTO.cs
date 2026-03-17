namespace BookingSystem.Core.DTOs.Shared;

public class PagedResultDTO<T>
{
    public List<T> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int CurrentPage { get; set; }
    public int TotalPages { get; set; }
}
