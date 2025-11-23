declare module '@/components/ui/*' {
  import { ComponentType } from 'react';
  const Component: ComponentType<any>;
  export default Component;
  export const Input: ComponentType<any>;
  export const Button: ComponentType<any>;
  export const ScrollArea: ComponentType<any>;
}
