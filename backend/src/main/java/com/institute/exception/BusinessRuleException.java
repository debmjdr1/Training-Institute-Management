package com.institute.exception;

/**
 * Thrown when input is well formed but breaks a domain rule, for example
 * enrolling into a cancelled batch or a batch whose course is inactive.
 * Maps to HTTP 422.
 */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
