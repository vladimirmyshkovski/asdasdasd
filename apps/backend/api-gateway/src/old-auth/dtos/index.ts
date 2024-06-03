export {
  SignInRequestDto,
  SignInResponseDto,
  SignInInputDto,
  SignInOutputDto,
} from './signin';
export {
  SignUpRequestDto,
  SignUpResponseDto,
  SignUpInputDto,
  SignUpOutputDto,
} from './signup';

export type JWTInputDto = {
  id: string;
};

export type JWTOutputDto = {
  accessToken: string;
  refreshToken: string;
};
