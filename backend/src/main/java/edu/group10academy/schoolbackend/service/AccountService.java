package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.error.ApiException;
import edu.group10academy.schoolbackend.model.AccountStatus;
import edu.group10academy.schoolbackend.model.Role;
import edu.group10academy.schoolbackend.model.SchoolRecords.UserAccount;
import edu.group10academy.schoolbackend.web.ApiDtos.AccountCreateRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.AccountResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.AccountUpdateRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.ProfileUpdateRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class AccountService {
    private final SchoolRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final String demoPassword;

    public AccountService(SchoolRepository repository, PasswordEncoder passwordEncoder,
                          @Value("${app.demo-password:password123}") String demoPassword) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.demoPassword = demoPassword;
    }

    public UserAccount requireAccount(String id) {
        return repository.findAccountById(id)
                .orElseThrow(() -> ApiException.notFound("Account not found."));
    }

    public AccountResponse view(UserAccount account) {
        return new AccountResponse(account.id(), account.role(), account.fullName(), account.email(),
                account.institutionalId(), account.department(), account.titleOrProgram(), account.yearLevel(),
                account.status().name(), account.phone(), account.address(), account.emergencyContact(),
                account.officeLocation(), account.specialization());
    }

    public List<AccountResponse> list(Role role) {
        return repository.findAccounts(role).stream().map(this::view).toList();
    }

    @Transactional
    public AccountResponse create(AccountCreateRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (repository.findAccountByEmail(email).isPresent()) {
            throw ApiException.conflict("An account with that email already exists.");
        }
        if (request.role() == Role.STUDENT && request.yearLevel() == null) {
            throw ApiException.badRequest("A student account requires a year level.");
        }
        String id = request.role().name().toLowerCase(Locale.ROOT) + "-" + UUID.randomUUID().toString().substring(0, 8);
        String code = switch (request.role()) {
            case STUDENT -> "STU";
            case LECTURER -> "FAC";
            case ADMIN -> "ADM";
        };
        String institutionalId = code + "-" + Year.now().getValue() + "-" +
                UUID.randomUUID().toString().substring(0, 4).toUpperCase(Locale.ROOT);
        UserAccount account = new UserAccount(id, email, passwordEncoder.encode(demoPassword), request.role(),
                request.fullName().trim(), institutionalId, request.department().trim(),
                request.titleOrProgram().trim(), request.yearLevel(), AccountStatus.ACTIVE,
                request.phone(), null, null, null, null);
        repository.insertAccount(account);
        return view(account);
    }

    @Transactional
    public AccountResponse update(String id, AccountUpdateRequest request) {
        UserAccount existing = requireAccount(id);
        if (existing.role() == Role.STUDENT && request.yearLevel() == null) {
            throw ApiException.badRequest("A student account requires a year level.");
        }
        repository.updateAccountProfile(id, request.fullName().trim(), request.department().trim(),
                request.titleOrProgram().trim(), request.yearLevel(), request.phone());
        return view(repository.findAccountById(existing.id()).orElseThrow());
    }

    @Transactional
    public AccountResponse setStatus(String id, String value) {
        UserAccount existing = requireAccount(id);
        AccountStatus status;
        try {
            status = AccountStatus.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (RuntimeException exception) {
            throw ApiException.badRequest("Status must be Active or Deactivated.");
        }
        repository.updateAccountStatus(id, status);
        return view(repository.findAccountById(existing.id()).orElseThrow());
    }

    @Transactional
    public AccountResponse updateOwnStudentProfile(String studentId, ProfileUpdateRequest request) {
        UserAccount student = requireAccount(studentId);
        if (student.role() != Role.STUDENT) {
            throw ApiException.forbidden("Only a student can update this profile.");
        }
        repository.updateStudentProfile(studentId, request.fullName().trim(), request.phone().trim(),
                request.address().trim(), request.emergencyContact() == null ? "" : request.emergencyContact().trim());
        return view(repository.findAccountById(studentId).orElseThrow());
    }
}
