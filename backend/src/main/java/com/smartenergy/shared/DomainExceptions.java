package com.smartenergy.shared;

public final class DomainExceptions {

    private DomainExceptions() {}

    public static class ResourceNotFoundException extends RuntimeException {
        public ResourceNotFoundException(String message) {
            super(message);
        }
    }

    public static class ForbiddenSiteAccessException extends RuntimeException {
        public ForbiddenSiteAccessException(String message) {
            super(message);
        }
    }

    public static class InvalidStateTransitionException extends RuntimeException {
        public InvalidStateTransitionException(String message) {
            super(message);
        }
    }
}
