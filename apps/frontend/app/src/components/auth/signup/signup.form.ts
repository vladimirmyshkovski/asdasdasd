import * as yup from "yup";
import { showBanner } from "../../../store/banner";
import { BASE_API_URL } from "../../../common/constants";
import type {
  ErrorResponse,
  SignUpResponse,
} from "../types";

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
    const response = await fetch(`${BASE_API_URL}/auth/signup`, {
      method: "POST",
      credentials: "omit",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });
    const json: SignUpResponse | ErrorResponse = await response.json();

    console.log('json', json)
    if ("successResponse" in json) {
        showBanner('Success', "error", "", 3000);
    }

    if ("errorResponse" in json) {
        const message = json.errorResponse?.message || `Something's wrong`
      showBanner(message, "error", "", 3000);
    }

    if ("statusCode" in json) {
      showBanner(json.message[0], "error", "", 3000);
      console.log("response", json);
    }
    console.log("response", response);
  },
}