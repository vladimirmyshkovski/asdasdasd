import * as yup from "yup";
import { showBanner } from "../../../store/banner";
import { BASE_API_URL } from "../../../common/constants";
import type {
  ErrorResponse,
  SignInResponse,
} from "../types";
import { setTokens } from "../../../store/auth";
import { setCookie } from "../../../utils/cookies";

export const properties = {
  initialValues: {
    email: '',
    password: '',
  },
  validationSchema: yup.object().shape({
    email: yup.string().max(25).email().required(),
    password: yup.string().min(8).max(25).required(),
  }),
  onSubmit: async (values) => {
    const response = await fetch(`${BASE_API_URL}/auth/signin`, {
      method: "POST",
      credentials: "omit",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });
    const json: SignInResponse | ErrorResponse = await response.json();

    if ('successResponse' in json) {
      if (json.successResponse) {
        const { accessToken, refreshToken} = setTokens(json.successResponse)
        console.log('accessToken', accessToken)
        console.log('refreshToken', refreshToken)
        if (accessToken && refreshToken) {
          console.log('success', json)
          showBanner('Success', "warning", "", 300000);
          setCookie('accessToken', accessToken, 1);
          window.location.href = '/dashboard'
        }
      }
    }

    if ("errorResponse" in json) {
      const message = json.errorResponse?.message || `Something's wrong`
      showBanner(message, "error", "", 3000);
    }

    if ("statusCode" in json) {
      showBanner(json.message[0], "error", "", 3000);
      console.log("response", json);
    }


    // const response = await fetch(`/api/v1/payments/create`, {
    //   method: "POST",
    //   credentials: "omit",
    //   headers: {
    //     "Content-Type": "application/json",
    //   },
    //   body: JSON.stringify(values),
    // });

    console.log("response", json);
  },
}