export const MethodTelegramClientDecorator = (
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor,
) => {
  const method = descriptor?.value;

  descriptor.value = async function <T>(...args: unknown[]): Promise<T> {
    const data = await method.apply(this, args);
    return data;
  };
};
