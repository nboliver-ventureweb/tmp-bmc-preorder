import { type MetafieldOwnerType } from 'app/types/admin.types';
import {
  METAFIELD_KEY_CONTACTID,
  METAFIELD_KEY_PREORDER_PRIORITY,
  METAFIELD_NAMESPACE_CUSTOM,
  METAFIELD_OWNERTYPE_COMPANY,
  METAFIELD_OWNERTYPE_CUSTOMER,
} from './constants';
import { type CustomerQueryType } from './schemas';
import { checkMetafieldValue } from './utils';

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

const emailFieldHandler = createAuthHandler<CustomerQueryType>((customer) => {
  if (!customer.defaultEmailAddress?.emailAddress) {
    return null;
  }

  return customer;
});

const sapFieldHandler = createAuthHandler<CustomerQueryType>((customer) => {
  if (!customer.sapAccountId) {
    return null;
  }

  if (
    !checkMetafieldValue(
      {
        namespace: METAFIELD_NAMESPACE_CUSTOM,
        key: METAFIELD_KEY_CONTACTID,
        ownerType: METAFIELD_OWNERTYPE_CUSTOMER as MetafieldOwnerType,
        cb: (value) => value !== '',
      },
      customer.sapAccountId,
    )
  ) {
    return null;
  }

  return customer;
});

const preOrderPriorityFieldHandler = createAuthHandler<CustomerQueryType>(
  (customer) => {
    if (!customer.companyContactProfiles.length) {
      return null;
    }

    const [firstItem] = customer.companyContactProfiles;
    if (!firstItem.company.metafield) {
      return null;
    }

    if (
      !checkMetafieldValue(
        {
          namespace: METAFIELD_NAMESPACE_CUSTOM,
          key: METAFIELD_KEY_PREORDER_PRIORITY,
          ownerType: METAFIELD_OWNERTYPE_COMPANY as MetafieldOwnerType,
          cb: (value) => value !== '',
        },
        firstItem.company.metafield,
      )
    ) {
      return null;
    }

    return customer;
  },
);

export const authCustomer = (customer: CustomerQueryType) => {
  emailFieldHandler
    .nextHandler(sapFieldHandler)
    .nextHandler(preOrderPriorityFieldHandler);

  return emailFieldHandler.handleCustomer(customer);
};
