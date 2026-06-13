export type ErrorResponse = {
  statusCode: number;
  message: string;
  error: string;
};

export type AddErrorResponse = {
    code: number;
    message: string;
}

export type AdSuccessResponse = {
  statusCode: number;
  message: string;
  error: string;
};

export type AdResponse = {
    success: AdSuccessResponse;
    error: AddErrorResponse;
}