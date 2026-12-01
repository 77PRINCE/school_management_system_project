package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.model.SchoolRecords.AcademicSettings;
import edu.group10academy.schoolbackend.web.ApiDtos.SettingsRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.SettingsResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AcademicSettingsService {
    private final SchoolRepository repository;

    public AcademicSettingsService(SchoolRepository repository) {
        this.repository = repository;
    }

    public SettingsResponse get() {
        return view(repository.findSettings());
    }

    @Transactional
    public SettingsResponse update(SettingsRequest request) {
        AcademicSettings settings = new AcademicSettings(request.registrationOpen(),
                request.examTimetablePublished(), request.resultsPublished());
        repository.saveSettings(settings);
        return view(settings);
    }

    private static SettingsResponse view(AcademicSettings settings) {
        return new SettingsResponse(settings.registrationOpen(), settings.examTimetablePublished(),
                settings.resultsPublished());
    }
}
