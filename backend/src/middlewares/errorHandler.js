function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  console.error(err);
  let statusCode;
  let details = {};

  // Multer file upload errors
  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 400;
    details = {
      success: false,
      message: "Uploaded file is too large.",
    };
  } else if (err.name === "MulterError") {
    statusCode = 400;
    details = {
      success: false,
      message: err.message || "File upload error.",
    };
  }

  // Unique key constraint violation
  else if (err.code === "P2002") {
    statusCode = 409;
    details = {
      success: false,
      message: "A record with this unique value already exists.",
    };
  }

  // Resource does not exist
  else if (err.code === "P2003") {
    statusCode = 404;
    details = {
      success: false,
      message:
        "The related data does not exist, or it is currently referenced by other items.",
    };
  }

  // Record not found
  else if (err.code === "P2025") {
    statusCode = 404;
    details = {
      success: false,
      message: "Record not found.",
    };
  }

  // Wrong ID format
  else if (err.code === "P2023") {
    statusCode = 400;
    details = {
      success: false,
      message: "Invalid ID format.",
    };
  }

  // 400 Bad Request
  else if (err.status === 400) {
    statusCode = 400;
    details = {
      success: false,
      message: err.message || "Request body could not be read properly.",
    };
  }

  // 401 Unauthorized
  else if (err.status === 401) {
    statusCode = 401;
    details = {
      success: false,
      message: err.message || "You are not authorized to access this page.",
    };
  }

  // 403 Forbidden
  else if (err.status === 403) {
    statusCode = 403;
    details = {
      success: false,
      message: err.message || "You are not authorized to access this page.",
    };
  }

  // 404 Not Found
  else if (err.status === 404) {
    statusCode = 404;
    details = {
      success: false,
      message: err.message || "The requested page was not found.",
    };
  }

  // 500 Internal Server Error
  else {
    statusCode = 500;
    details = {
      success: false,
      message:
        err.message ||
        "Something went wrong on our server. Please try again later.",
    };
  }

  return res.status(statusCode).json(details);
}

export default errorHandler;
