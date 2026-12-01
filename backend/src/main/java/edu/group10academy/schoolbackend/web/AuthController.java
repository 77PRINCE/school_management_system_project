package edu.group10academy.schoolbackend.web;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.error.ApiException;
import edu.group10academy.schoolbackend.model.AccountStatus;
import edu.group10academy.schoolbackend.security.AccountPrincipal;
import edu.group10academy.schoolbackend.service.AccountService;
import edu.group10academy.schoolbackend.web.ApiDtos.AccountResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.LoginRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.LoginResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.MessageResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Locale;

@RestController
@RequestMapping("/api")
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final SchoolRepository repository;
    private final AccountService accounts;

    public AuthController(AuthenticationManager authenticationManager,
                          SecurityContextRepository securityContextRepository,
                          SchoolRepository repository,
                          AccountService accounts) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.repository = repository;
        this.accounts = accounts;
    }

    @PostMapping("/auth/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request,
                               HttpServletRequest servletRequest,
                               HttpServletResponse servletResponse) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        var account = repository.findAccountByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (account.status() == AccountStatus.DEACTIVATED) {
            throw ApiException.forbidden("Account deactivated. Contact the administrator.");
        }
        if (request.expectedRole() != null && request.expectedRole() != account.role()) {
            throw ApiException.forbidden("This account belongs to a different role.");
        }

        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.password()));
        } catch (BadCredentialsException exception) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        } catch (AuthenticationException exception) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Sign-in was rejected.");
        }

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, servletRequest, servletResponse);
        AccountResponse user = accounts.view(account);
        return new LoginResponse(user, "Signed in successfully.");
    }

    @PostMapping("/auth/logout")
    public MessageResponse logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
        SecurityContextHolder.clearContext();
        return new MessageResponse("Signed out successfully.");
    }

    @GetMapping("/me")
    public AccountResponse currentUser(@org.springframework.security.core.annotation.AuthenticationPrincipal
                                       AccountPrincipal principal) {
        return accounts.view(accounts.requireAccount(principal.accountId()));
    }
}
