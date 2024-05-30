export type ErrorResponse = {
  statusCode: number;
  message: string;
  error: string;
};

export type SignUpErrorResponse = {
    code: number;
    message: string
}

export type SignUpSuccessResponse = {
  id: string;
  email: string;
  password: string;
  verified: boolean;
}

export type SignUpResponse = {
  errorResponse?: SignUpErrorResponse,
  successResponse?: SignUpSuccessResponse 
}

export type SignInSuccessResponse = {
  accessToken: '',
  refreshToken: ''
}

export type SignInErrorResponse = SignUpErrorResponse

export type SignInResponse = {
  successResponse?: SignInSuccessResponse,
  errorResponse?: SignInErrorResponse
}