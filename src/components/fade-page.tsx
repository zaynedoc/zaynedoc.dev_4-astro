import type { ComponentPropsWithoutRef } from 'react';
export function FadePage({className='portfolio interior', ...props}: ComponentPropsWithoutRef<'main'>) {
  return <main id="top" className={className} {...props} />;
}
