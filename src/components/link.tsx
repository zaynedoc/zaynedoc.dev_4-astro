import type { AnchorHTMLAttributes, MouseEvent } from 'react';
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean; onNavigate?: () => void };
export default function Link({ prefetch: _prefetch, onNavigate, onClick, ...props }: Props) {
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && props.target !== '_blank') onNavigate?.();
  }
  return <a {...props} onClick={navigate} />;
}
