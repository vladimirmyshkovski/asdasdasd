import * as yup from "yup";
import { BASE_API_URL } from "../../../common/constants";

export const properties = {
  initialValues: {
    code: '',
  },
  validationSchema: yup.object().shape({
    code: yup.string().min(4).max(8).required(),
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

    console.log('response', response)
  },
}