import * as yup from "yup";
import { BASE_API_URL } from "../../common/constants";
import type {
  ErrorResponse,
  AdResponse
} from "./ad.types";
export type Tag = { id: number, name: string, selected: boolean };
export const properties = {
  initialValues: {
    title: '',
    description: '',
    tags: ["Sport", "Business", "News"],
    country: 'Russia',
    category: 'Sport'
  },
  validationSchema: yup.object().shape({
    title: yup.string().min(12).max(100).required(),
    description: yup.string().min(25).max(500).required(),
    tags: yup.array().min(1).of(
      yup.string().required()
    ),
    country: yup.string().required(),
    category: yup.string().required()
  }),
  onSubmit: async (values: { title: string; description: string, category: string; country: string; tags: string[] }) => {
    console.log('values', values)
    const response = await fetch(`${BASE_API_URL}/companies/123/ads/add`, {
      method: "POST",
      credentials: "omit",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });
    const json: AdResponse | ErrorResponse = await response.json();
  },
}