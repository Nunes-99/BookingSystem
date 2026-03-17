using BookingSystem.Application.Interfaces.Services;
using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;

namespace BookingSystem.Application.UseCases.Professionals;
public class ConsultarAvailableSlotsUseCase : IConsultarAvailableSlotsUseCase
{
    private readonly ISlotCalculatorService _slotCalc;
    private readonly IServiceRepository _serviceRepo;
    public ConsultarAvailableSlotsUseCase(ISlotCalculatorService slotCalc, IServiceRepository serviceRepo) { _slotCalc = slotCalc; _serviceRepo = serviceRepo; }
    public async Task<List<TimeSlotViewModel>> Execute(int professionalId, DateOnly date, int serviceId)
    {
        var service = await _serviceRepo.GetById(serviceId) ?? throw new NotFoundException("Serviço não encontrado.");
        return await _slotCalc.GetAvailableSlots(professionalId, date, service.DurationMinutes);
    }
}
