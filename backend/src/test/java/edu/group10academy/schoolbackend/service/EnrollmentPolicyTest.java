package edu.group10academy.schoolbackend.service;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertEquals;

class EnrollmentPolicyTest {
    @ParameterizedTest
    @CsvSource({
            "false,false,true,false,REGISTRATION_CLOSED",
            "false,false,true,true,REGISTRATION_CLOSED",
            "false,false,false,false,REGISTRATION_CLOSED",
            "false,false,false,true,REGISTRATION_CLOSED",
            "false,true,true,false,REGISTRATION_CLOSED",
            "false,true,true,true,REGISTRATION_CLOSED",
            "false,true,false,false,REGISTRATION_CLOSED",
            "false,true,false,true,REGISTRATION_CLOSED",
            "true,false,true,false,NOT_ELIGIBLE",
            "true,false,true,true,NOT_ELIGIBLE",
            "true,false,false,false,NOT_ELIGIBLE",
            "true,false,false,true,NOT_ELIGIBLE",
            "true,true,true,false,ALREADY_ENROLLED",
            "true,true,true,true,ALREADY_ENROLLED",
            "true,true,false,false,COURSE_FULL",
            "true,true,false,true,NONE"
    })
    void coversCourseRegistrationDecisionTable(boolean open, boolean eligible, boolean enrolled,
                                               boolean seatAvailable, EnrollmentPolicy.Failure expected) {
        assertEquals(expected, EnrollmentPolicy.decide(open, eligible, enrolled, seatAvailable));
    }
}
