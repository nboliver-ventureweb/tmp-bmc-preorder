import {
  METAFIELD_KEY_CONTACTID,
  METAFIELD_NAMESPACE_CUSTOM,
  METAFIELD_OWNERTYPE_CUSTOMER,
} from './constants';
import { type CustomerQueryType } from './schemas';

type HandlerFn<T> = (param: T) => T | null;

type AuthorizeCustomerHandler<T> = {
  nextHandler: (
    handler: AuthorizeCustomerHandler<T>,
  ) => AuthorizeCustomerHandler<T>;
  handleCustomer: (customer: T) => T | null;
};

const createAuthHandler = <T extends CustomerQueryType>(
  handlerFn: HandlerFn<T>,
): AuthorizeCustomerHandler<T> => {
  let handler: AuthorizeCustomerHandler<T>;

  const nextHandler = (next: AuthorizeCustomerHandler<T>) => {
    handler = next;

    return handler;
  };

  const handleCustomer = (customer: T) => {
    const result = handlerFn(customer);
    if (!result) {
      return null;
    }

    if (handler) {
      return handler.handleCustomer(result);
    }

    return result;
  };

  return {
    nextHandler,
    handleCustomer,
  };
};

const emailFieldHandler = createAuthHandler((customer) => {
  if (!customer.defaultEmailAddress?.emailAddress) {
    return null;
  }

  return customer;
});

const sapFieldHandler = createAuthHandler((customer) => {
  if (!customer.metafields.nodes.length) {
    return null;
  }

  const sapMetaField = customer.metafields.nodes.find(
    ({ key, namespace, ownerType, value }) =>
      namespace === METAFIELD_NAMESPACE_CUSTOM &&
      key === METAFIELD_KEY_CONTACTID &&
      ownerType === METAFIELD_OWNERTYPE_CUSTOMER &&
      value !== '',
  );
  if (!sapMetaField) {
    return null;
  }

  return customer;
});

export const authCustomer = (customer: CustomerQueryType) => {
  emailFieldHandler.nextHandler(sapFieldHandler);

  return emailFieldHandler.handleCustomer(customer);
};
