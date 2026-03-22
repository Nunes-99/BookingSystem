using BookingSystem.Application.InputModels.Appointments;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Entities.Appointments;
using BookingSystem.Core.Enums;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;
using BookingSystem.Core.Interfaces.Database.Repositories.Clients;
using BookingSystem.Core.Interfaces.Database.Repositories.Professionals;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;

namespace BookingSystem.Application.UseCases.Appointments;
public class CadastrarAppointmentUseCase : ICadastrarAppointmentUseCase
{
    private readonly IAppointmentRepository _repo;
    private readonly IServiceRepository _serviceRepo;
    private readonly IClientRepository _clientRepo;
    private readonly IProfessionalRepository _profRepo;
    private readonly IUnitOfWork _unitOfWork;
    public CadastrarAppointmentUseCase(IAppointmentRepository repo, IServiceRepository serviceRepo,
        IClientRepository clientRepo, IProfessionalRepository profRepo, IUnitOfWork unitOfWork)
    { _repo = repo; _serviceRepo = serviceRepo; _clientRepo = clientRepo; _profRepo = profRepo; _unitOfWork = unitOfWork; }

    public async Task<AppointmentViewModel> Execute(AppointmentInputModel inputModel)
    {
        inputModel.Validar();

        var client = await _clientRepo.GetById(inputModel.ClientId) ?? throw new NotFoundException("Cliente não encontrado.");
        var professional = await _profRepo.GetById(inputModel.ProfessionalId) ?? throw new NotFoundException("Profissional não encontrado.");
        var service = await _serviceRepo.GetById(inputModel.ServiceId) ?? throw new NotFoundException("Serviço não encontrado.");

        var newEnd = inputModel.StartDateTime.AddMinutes(service.DurationMinutes);
        var date = DateOnly.FromDateTime(inputModel.StartDateTime);
        var existing = await _repo.GetByDateAndProfessional(inputModel.ProfessionalId, date,
            [AppointmentStatus.Cancelled, AppointmentStatus.Completed]);

        var hasOverlap = existing.Any(a =>
            a.StartDateTime < newEnd && a.EndDateTime > inputModel.StartDateTime);
        if (hasOverlap)
            throw new DomainException("Já existe um agendamento neste horário para este profissional.");

        var appt = new Appointment(inputModel.ClientId, inputModel.ProfessionalId, inputModel.ServiceId,
            inputModel.StartDateTime, service.DurationMinutes, inputModel.Notes);
        _repo.Create(appt);
        await _unitOfWork.SaveChangesAsync();
        return new AppointmentViewModel { Id = appt.Id, ClientId = appt.ClientId, ProfessionalId = appt.ProfessionalId,
            ServiceId = appt.ServiceId, ServiceName = service.Name, DurationMinutes = service.DurationMinutes, Price = service.Price,
            StartDateTime = appt.StartDateTime, EndDateTime = appt.EndDateTime, Status = appt.Status.ToString(), Notes = appt.Notes };
    }
}
