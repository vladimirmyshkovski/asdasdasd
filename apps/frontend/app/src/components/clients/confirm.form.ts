import * as yup from "yup";
import { getToken } from "../../store";
import { BASE_API_URL } from "../../common/constants";

const token = getToken()
export const properties = {
  initialValues: {
    code: '',
    password: '',
  },
  validationSchema: yup.object().shape({
    code: yup.string().max(25).email().required(),
    password: yup.string().min(4).max(25).required(),
  }),
  onSubmit: async (values) => {
    await fetch(`${BASE_API_URL}/auth/signin`, {
      method: "POST",
      credentials: "omit",
      headers: {
        "Authentication": `Beaner ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });
 },
}