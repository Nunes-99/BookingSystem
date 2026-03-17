using BookingSystem.Application.InputModels.Appointments;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Entities.Appointments;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;

namespace BookingSystem.Application.UseCases.Appointments;
public class CadastrarAppointmentUseCase : ICadastrarAppointmentUseCase
{
    private readonly IAppointmentRepository _repo;
    private readonly IServiceRepository _serviceRepo;
    private readonly IUnitOfWork _unitOfWork;
    public CadastrarAppointmentUseCase(IAppointmentRepository repo, IServiceRepository serviceRepo, IUnitOfWork unitOfWork)
    { _repo = repo; _serviceRepo = serviceRepo; _unitOfWork = unitOfWork; }

    public async Task<AppointmentViewModel> Execute(AppointmentInputModel inputModel)
    {
        inputModel.Validar();
        var service = await _serviceRepo.GetById(inputModel.ServiceId) ?? throw new NotFoundException("Serviço não encontrado.");
        var appt = new Appointment(inputModel.ClientId, inputModel.ProfessionalId, inputModel.ServiceId,
            inputModel.StartDateTime, service.DurationMinutes, inputModel.Notes);
        _repo.Create(appt);
        await _unitOfWork.SaveChangesAsync();
        return new AppointmentViewModel { Id = appt.Id, ClientId = appt.ClientId, ProfessionalId = appt.ProfessionalId,
            ServiceId = appt.ServiceId, ServiceName = service.Name, DurationMinutes = service.DurationMinutes, Price = service.Price,
            StartDateTime = appt.StartDateTime, EndDateTime = appt.EndDateTime, Status = appt.Status.ToString(), Notes = appt.Notes };
    }
}
