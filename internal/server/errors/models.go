package errors

import (
	"fmt"
)

type HTTPError struct {
	Code    string `json:"code"`
	Message string `json:"message"`
	Reason  string `json:"reason"`
}

func NewHTTPError(code string, message string) *HTTPError {
	return &HTTPError{
		Code:    code,
		Message: message,
	}
}

func (e *HTTPError) WithReason(err error) *HTTPError {
	e.Reason = err.Error()
	return e
}

func (e *HTTPError) Error() string {
	return fmt.Sprintf("code: %s, message: %s, reason: %s", e.Code, e.Message, e.Reason)
}
