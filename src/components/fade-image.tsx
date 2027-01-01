import type { ImgHTMLAttributes } from 'react';
import manifest from '../data/images.generated.json';
type Source = string | { src: string; width?: number; height?: number };
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: Source; fill?: boolean; unoptimized?: boolean; priority?: boolean };
export function FadeImage({src, fill, unoptimized, priority, loading, style, ...props}: Props) {
  const original = typeof src === 'string' ? src : src.src;
  const image = (manifest as Record<string,{width:number;height:number;variants:{src:string;width:number}[]}>)[original];
  const fullSize = unoptimized || (loading === 'eager' && !fill);
  const optimized = image?.variants.find(variant=>variant.width>=640) ?? image?.variants.at(-1);
  const sizes = props.sizes ?? (Number(props.width)<=240 ? `${props.width}px` : fill ? '(max-width:640px) 55vw,240px' : '(max-width:710px) 90vw,664px');
  return <img {...props} width={props.width ?? (fill ? undefined : image?.width)} height={props.height ?? (fill ? undefined : image?.height)} src={fullSize ? original : optimized?.src ?? original} srcSet={!fullSize && image ? image.variants.map(variant=>`${variant.src} ${variant.width}w`).join(',') : undefined} sizes={!fullSize && image ? sizes : props.sizes} loading={priority ? 'eager' : loading ?? 'lazy'} decoding="async" fetchPriority={priority ? 'high' : undefined} style={fill ? {position:'absolute',inset:0,width:'100%',height:'100%',...style} : style} />;
}
