package edu.group10academy.schoolbackend.security;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class SchoolUserDetailsService implements UserDetailsService {
    private final SchoolRepository repository;

    public SchoolUserDetailsService(SchoolRepository repository) {
        this.repository = repository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return repository.findAccountByEmail(email.trim().toLowerCase())
                .map(AccountPrincipal::new)
                .orElseThrow(() -> new UsernameNotFoundException("No institutional account found."));
    }
}
