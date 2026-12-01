package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.model.ResultStatus;

public final class ResultVisibilityPolicy {
    private ResultVisibilityPolicy() {}

    public static boolean isVisible(ResultStatus status, boolean published) {
        if (status != ResultStatus.APPROVED) return false;
        if (!published) return false;
        return true;
    }
}
