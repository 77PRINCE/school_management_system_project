package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.model.ResultStatus;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ResultVisibilityPolicyTest {
    @Test void hidesDraftResultsEvenAfterPublicationFlagIsSet() {
        assertFalse(ResultVisibilityPolicy.isVisible(ResultStatus.DRAFT, true));
    }

    @Test void hidesApprovedResultsBeforePublication() {
        assertFalse(ResultVisibilityPolicy.isVisible(ResultStatus.APPROVED, false));
    }

    @Test void showsApprovedResultsAfterPublication() {
        assertTrue(ResultVisibilityPolicy.isVisible(ResultStatus.APPROVED, true));
    }
}
