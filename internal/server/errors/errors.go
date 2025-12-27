package errors

var (
	InternalServerError = HTTPError{Code: "0001", Message: "internal server error"}
	InvalidUserIDError  = HTTPError{Code: "0002", Message: "invalid user ID"}
)
