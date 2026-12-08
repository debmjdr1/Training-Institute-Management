package com.institute.exception;

/**
 * Thrown when a request conflicts with the current state: duplicate business
 * identifier, duplicate active enrolment, batch full, capacity dropped below
 * the enrolled count, or deleting a record that still has dependants.
 * Maps to HTTP 409.
 */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
