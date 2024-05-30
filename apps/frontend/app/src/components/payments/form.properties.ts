import * as yup from "yup";

export const properties = {
  initialValues: {
    amount: 0,
    currency: "RUB",
  },
  validationSchema: yup.object().shape({
    amount: yup.number().min(0).required(),
    currency: yup.string().required(),
  }),
  onSubmit: async (values) => {
    const response = await fetch(`/api/v1/payments/create`, {
      method: "POST",
      credentials: "omit",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    console.log("response", response);
  },
}