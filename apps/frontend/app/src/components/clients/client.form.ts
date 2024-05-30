import * as yup from "yup";
import { BASE_API_URL } from "../../common/constants";
import { getToken } from "../../store";

const token = getToken()
export const properties = {
  initialValues: {
    phone: '',
    name: '',
    apiId: '',
    apiHash: '',
  },
  validationSchema: yup.object().shape({
    phone: yup.string().min(5).max(12).required(),
    name: yup.string().min(3).max(25).required(),
    apiId: yup.string().min(3).max(25).required(),
    apiHash: yup.string().min(3).max(25).required(),
  }),
  onSubmit: async (values: { phone: string; name: string, apiId: string; apiHash: string; }) => {
    console.log('values', values)
    await fetch(`${BASE_API_URL}/accounts/`, {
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