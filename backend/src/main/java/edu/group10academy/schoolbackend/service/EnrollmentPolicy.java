package edu.group10academy.schoolbackend.service;

public final class EnrollmentPolicy {
    private EnrollmentPolicy() {}

    public static Failure decide(boolean registrationOpen, boolean eligible,
                                 boolean alreadyEnrolled, boolean seatAvailable) {
        if (!registrationOpen) return Failure.REGISTRATION_CLOSED;
        if (!eligible) return Failure.NOT_ELIGIBLE;
        if (alreadyEnrolled) return Failure.ALREADY_ENROLLED;
        if (!seatAvailable) return Failure.COURSE_FULL;
        return Failure.NONE;
    }

    public enum Failure {
        NONE,
        REGISTRATION_CLOSED,
        NOT_ELIGIBLE,
        ALREADY_ENROLLED,
        COURSE_FULL
    }
}
