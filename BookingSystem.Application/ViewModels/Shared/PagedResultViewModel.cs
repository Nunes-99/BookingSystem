namespace BookingSystem.Application.ViewModels.Shared;
public class PagedResultViewModel<T> { public List<T> Items { get; set; } = []; public int TotalCount { get; set; } public int CurrentPage { get; set; } public int TotalPages { get; set; } public bool HasNext => CurrentPage < TotalPages; public bool HasPrevious => CurrentPage > 1; }
