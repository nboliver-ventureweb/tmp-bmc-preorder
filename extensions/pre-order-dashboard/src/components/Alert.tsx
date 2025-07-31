import type { PropsWithChildren } from 'react';

type Props = object;

export const Alert = ({ children }: PropsWithChildren<Props>) => {
  return (
    <div>
      <div className="rounded-md bg-red-50 p-4">
        <div className="flex">
          <div className="shrink-0"></div>
          <div className="ml-3">
            <h3 className="text-lg text-red-800 mb-1">Error</h3>
            <div className="mt-2 text-sm text-red-700">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
